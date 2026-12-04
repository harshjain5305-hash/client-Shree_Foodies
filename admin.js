import { CONFIG, isSupabaseConfigured } from './config.js';

const ADMIN_TOKEN_KEY = 'sfc_admin_token';
const ADMIN_EXP_KEY = 'sfc_admin_exp';
const QR_CDN_URL = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js';
const MAX_EDGE_PX = 1280;
const TARGET_PHOTO_BYTES = Math.floor(1.9 * 1024 * 1024); // High quality while safely under 2 MB
const HARD_MAX_PHOTO_BYTES = 2 * 1024 * 1024;

let ctx = null;
let tokenExpiryTimer = null;
let lockoutTimer = null;
let clientLockedUntil = 0;
let qrLibPromise = null;
let logoImgPromise = null;

const adminState = {
  token: null,
  expiresAt: 0,
  isDirty: false,
  isSaving: false,
  pendingDeletes: new Set(),
  newlyUploadedUrls: new Set(),
  uploadingItemIds: new Map(), // itemId -> percent
};

const modalEls = {
  ownerBar: document.getElementById('owner-bar'),
  btnQrTool: document.getElementById('btn-qr-tool'),
  btnLogout: document.getElementById('btn-owner-logout'),
  btnAddCategory: document.getElementById('btn-add-category'),
  ownerSaveBar: document.getElementById('owner-save-bar'),
  saveStatusText: document.getElementById('save-status-text'),
  btnDiscard: document.getElementById('btn-discard-changes'),
  btnSave: document.getElementById('btn-save-changes'),
  loginModal: document.getElementById('login-modal'),
  loginCard: document.getElementById('login-card'),
  loginForm: document.getElementById('login-form'),
  pwInput: document.getElementById('admin-password-input'),
  togglePwBtn: document.getElementById('toggle-password-btn'),
  loginErr: document.getElementById('login-error-msg'),
  loginSubmit: document.getElementById('login-submit-btn'),
  qrModal: document.getElementById('qr-modal'),
  qrUrlInput: document.getElementById('qr-url-input'),
  qrLogoToggle: document.getElementById('qr-logo-toggle'),
  qrCanvas: document.getElementById('qr-preview-canvas'),
  qrErr: document.getElementById('qr-error-msg'),
  btnQrDownload: document.getElementById('btn-qr-download'),
};

function getFunctionUrl() {
  const base = CONFIG.SUPABASE_URL.replace(/\/+$/, '');
  return `${base}/functions/v1/${CONFIG.ADMIN_FUNCTION_NAME || 'admin'}`;
}

function getHeaders(includeAuthToken = false) {
  const headers = {
    'Content-Type': 'application/json',
    apikey: CONFIG.SUPABASE_ANON_KEY,
    Authorization: `Bearer ${CONFIG.SUPABASE_ANON_KEY}`,
  };
  if (includeAuthToken && adminState.token) {
    headers['x-admin-token'] = adminState.token;
  }
  return headers;
}

function generateUuid() {
  if (crypto && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// =========================================================
// SESSION & TOKEN EXPIRY MANAGEMENT
// =========================================================
function saveSession(token, expiresAt) {
  adminState.token = token;
  adminState.expiresAt = expiresAt;
  try {
    sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
    sessionStorage.setItem(ADMIN_EXP_KEY, String(expiresAt));
  } catch {}
  scheduleExpiryTimer();
}

function clearSession() {
  adminState.token = null;
  adminState.expiresAt = 0;
  window.clearTimeout(tokenExpiryTimer);
  try {
    sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    sessionStorage.removeItem(ADMIN_EXP_KEY);
  } catch {}
}

function scheduleExpiryTimer() {
  window.clearTimeout(tokenExpiryTimer);
  if (!adminState.expiresAt) return;
  const remaining = adminState.expiresAt - Date.now();
  if (remaining <= 0) {
    handleSessionExpired();
    return;
  }
  tokenExpiryTimer = window.setTimeout(() => {
    handleSessionExpired();
  }, Math.min(remaining, 2147483000));
}

function handleSessionExpired() {
  const wasEditing = ctx?.appState?.isEditing;
  clearSession();
  if (wasEditing) {
    exitEditMode(true);
    ctx.showToast('Session expired. Returned to read-only mode.', 'error');
  }
}

function toFriendlyError(err, actionLabel) {
  if (ctx?.friendlyErrorMessage) {
    return ctx.friendlyErrorMessage(err, actionLabel);
  }
  return err?.message || `Could not ${actionLabel}. Please try again.`;
}

async function callAdminJson(payload, requiresToken = true) {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase not configured');
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 12000);

  try {
    const res = await fetch(getFunctionUrl(), {
      method: 'POST',
      headers: getHeaders(requiresToken),
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const data = await res.json().catch(() => ({}));
    if (res.status === 401 && requiresToken) {
      handleSessionExpired();
      const err = new Error('Your owner session expired. Please log in again.');
      err.status = 401;
      throw err;
    }
    if (!res.ok) {
      const err = new Error(data.error || `Request failed (${res.status})`);
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

// =========================================================
// LOGIN MODAL + SHAKE + LOCKOUT
// =========================================================
function openLoginModal() {
  modalEls.pwInput.value = '';
  modalEls.pwInput.type = 'password';
  modalEls.togglePwBtn.setAttribute('aria-pressed', 'false');
  modalEls.togglePwBtn.textContent = '👁';
  if (clientLockedUntil > Date.now()) {
    showLockoutCountdown(clientLockedUntil);
  } else {
    clientLockedUntil = 0;
    modalEls.loginSubmit.disabled = false;
    modalEls.loginErr.hidden = true;
    modalEls.loginErr.textContent = '';
  }
  modalEls.loginModal.hidden = false;
  document.body.classList.add('modal-open');
  window.setTimeout(() => modalEls.pwInput.focus(), 30);
}

function closeLoginModal() {
  modalEls.loginModal.hidden = true;
  window.clearInterval(lockoutTimer);
  if (modalEls.qrModal.hidden && ctx.els.confirmModal.hidden && ctx.els.lightbox.hidden) {
    document.body.classList.remove('modal-open');
  }
}

function triggerLoginShake() {
  modalEls.loginCard.classList.remove('is-shaking');
  void modalEls.loginCard.offsetWidth;
  modalEls.loginCard.classList.add('is-shaking');
}

function showLockoutCountdown(lockedUntilMs, initialSeconds) {
  window.clearInterval(lockoutTimer);
  const endMs = lockedUntilMs || Date.now() + (initialSeconds || 600) * 1000;
  clientLockedUntil = endMs;

  const update = () => {
    const secs = Math.max(0, Math.ceil((endMs - Date.now()) / 1000));
    if (secs <= 0) {
      window.clearInterval(lockoutTimer);
      clientLockedUntil = 0;
      modalEls.loginSubmit.disabled = false;
      modalEls.loginErr.hidden = true;
      return;
    }
    const mins = Math.floor(secs / 60);
    const rem = String(secs % 60).padStart(2, '0');
    modalEls.loginSubmit.disabled = true;
    modalEls.loginErr.hidden = false;
    modalEls.loginErr.textContent = `Too many wrong attempts. Try again in ${mins}:${rem}.`;
  };

  update();
  lockoutTimer = window.setInterval(update, 1000);
}

async function handleLoginSubmit(e) {
  e.preventDefault();
  const password = modalEls.pwInput.value;
  if (!password) {
    modalEls.loginErr.hidden = false;
    modalEls.loginErr.textContent = 'Please type your admin password first.';
    triggerLoginShake();
    modalEls.pwInput.focus();
    return;
  }

  modalEls.loginSubmit.disabled = true;
  modalEls.loginSubmit.textContent = 'Checking...';
  modalEls.loginErr.hidden = true;

  const slowNoticeTimer = window.setTimeout(() => {
    modalEls.loginSubmit.textContent = 'Still checking...';
  }, 3000);

  try {
    const data = await callAdminJson({ action: 'login', password }, false);
    window.clearTimeout(slowNoticeTimer);
    saveSession(data.token, data.expiresAt);
    closeLoginModal();
    enterEditMode();
    ctx.showToast('Owner mode unlocked', 'success');
  } catch (err) {
    window.clearTimeout(slowNoticeTimer);
    triggerLoginShake();
    if (err.status === 429) {
      showLockoutCountdown(err.data?.lockedUntil, err.data?.retryAfterSeconds);
    } else if (err.status === 401) {
      const rem = err.data?.remainingAttempts;
      const suffix = typeof rem === 'number' ? ` (${rem} ${rem === 1 ? 'try' : 'tries'} left)` : '';
      modalEls.loginErr.hidden = false;
      modalEls.loginErr.textContent = `Wrong password. Please try again.${suffix}`;
      modalEls.pwInput.select();
    } else {
      modalEls.loginErr.hidden = false;
      modalEls.loginErr.textContent = toFriendlyError(err, 'verify the password');
    }
  } finally {
    window.clearTimeout(slowNoticeTimer);
    if (!modalEls.loginErr.textContent.includes('Try again in')) {
      modalEls.loginSubmit.disabled = false;
    }
    modalEls.loginSubmit.textContent = 'Unlock Menu';
  }
}

// =========================================================
// EDIT MODE STATE, DIRTY TRACKING & INLINE HOOKS
// =========================================================
function refreshDirtyState() {
  const dirty =
    JSON.stringify(ctx.appState.draftMenu) !== JSON.stringify(ctx.appState.savedMenu);
  adminState.isDirty = dirty;
  modalEls.saveStatusText.classList.remove('is-error');
  modalEls.saveStatusText.textContent = dirty ? 'Unsaved changes' : 'All changes saved';
  modalEls.saveStatusText.classList.toggle('is-dirty', dirty);
  modalEls.btnDiscard.disabled = !dirty || adminState.isSaving;
  modalEls.btnSave.disabled = !dirty || adminState.isSaving;
}

function enterEditMode() {
  const { appState, els, cloneMenu, renderAll, updateStickyOffsets } = ctx;
  appState.draftMenu = cloneMenu(appState.savedMenu || ctx.seedMenu);
  appState.isEditing = true;
  appState.searchQuery = '';
  if (els.searchInput) els.searchInput.value = '';
  adminState.pendingDeletes.clear();
  adminState.newlyUploadedUrls.clear();
  document.body.classList.add('is-editing');
  modalEls.ownerBar.hidden = false;
  modalEls.ownerSaveBar.hidden = false;
  refreshDirtyState();
  renderAll();
  updateStickyOffsets();
}

function exitEditMode(discardUnsaved = false) {
  const { appState, cloneMenu, renderAll, updateStickyOffsets } = ctx;
  if (discardUnsaved) {
    appState.draftMenu = cloneMenu(appState.savedMenu || ctx.seedMenu);
    adminState.pendingDeletes.clear();
    adminState.newlyUploadedUrls.clear();
  }
  appState.isEditing = false;
  adminState.isDirty = false;
  document.body.classList.remove('is-editing');
  modalEls.ownerBar.hidden = true;
  modalEls.ownerSaveBar.hidden = true;
  renderAll();
  updateStickyOffsets();
}

function syncChipLabel(cat) {
  const chip = ctx.els.categoryChips.querySelector(`.cat-chip[data-category-id="${cat.id}"]`);
  if (!chip) return;
  const spans = chip.querySelectorAll('span');
  if (spans[0]) spans[0].textContent = cat.icon || '🍽️';
  if (spans[1]) spans[1].textContent = cat.name_en || 'Category';
}

function moveCategory(catId, delta) {
  const cats = ctx.appState.draftMenu.categories;
  cats.sort((a, b) => (a.position || 0) - (b.position || 0));
  const idx = cats.findIndex((c) => c.id === catId);
  const targetIdx = idx + delta;
  if (idx < 0 || targetIdx < 0 || targetIdx >= cats.length) return;
  const [moved] = cats.splice(idx, 1);
  cats.splice(targetIdx, 0, moved);
  cats.forEach((c, i) => {
    c.position = i + 1;
  });
  refreshDirtyState();
  ctx.renderAll();
}

function moveItem(categoryId, itemId, delta) {
  const allItems = ctx.appState.draftMenu.items;
  const catItems = allItems
    .filter((i) => i.category_id === categoryId)
    .sort((a, b) => (a.position || 0) - (b.position || 0));
  const idx = catItems.findIndex((i) => i.id === itemId);
  const targetIdx = idx + delta;
  if (idx < 0 || targetIdx < 0 || targetIdx >= catItems.length) return;
  const [moved] = catItems.splice(idx, 1);
  catItems.splice(targetIdx, 0, moved);
  catItems.forEach((item, i) => {
    item.position = i + 1;
  });
  refreshDirtyState();
  ctx.renderAll();
}

async function deleteCategoryWithConfirm(cat) {
  const catItems = ctx.appState.draftMenu.items.filter((i) => i.category_id === cat.id);
  const countNote = catItems.length
    ? ` and its ${catItems.length} item${catItems.length === 1 ? '' : 's'}`
    : '';
  const ok = await ctx.showConfirm({
    title: 'Delete category?',
    message: `Remove "${cat.name_en || 'Untitled'}"${countNote}? You can still Discard before saving.`,
    confirmLabel: 'Delete category',
    danger: true,
  });
  if (!ok) return;

  catItems.forEach((item) => {
    if (item.photo_url) adminState.pendingDeletes.add(item.photo_url);
  });

  ctx.appState.draftMenu.items = ctx.appState.draftMenu.items.filter(
    (i) => i.category_id !== cat.id,
  );
  ctx.appState.draftMenu.categories = ctx.appState.draftMenu.categories.filter(
    (c) => c.id !== cat.id,
  );
  ctx.appState.draftMenu.categories.forEach((c, idx) => {
    c.position = idx + 1;
  });

  refreshDirtyState();
  ctx.renderAll();
}

async function deleteItemWithConfirm(item) {
  const ok = await ctx.showConfirm({
    title: 'Delete item?',
    message: `Remove "${item.name_en || 'this item'}" from the menu?`,
    confirmLabel: 'Delete item',
    danger: true,
  });
  if (!ok) return;

  if (item.photo_url) {
    adminState.pendingDeletes.add(item.photo_url);
  }
  ctx.appState.draftMenu.items = ctx.appState.draftMenu.items.filter((i) => i.id !== item.id);
  ctx.appState.draftMenu.items
    .filter((i) => i.category_id === item.category_id)
    .sort((a, b) => (a.position || 0) - (b.position || 0))
    .forEach((i, idx) => {
      i.position = idx + 1;
    });

  refreshDirtyState();
  ctx.renderAll();
}

function addNewItem(categoryId) {
  const catItems = ctx.appState.draftMenu.items.filter((i) => i.category_id === categoryId);
  const newItem = {
    id: generateUuid(),
    category_id: categoryId,
    position: catItems.length + 1,
    name_en: 'New Item',
    name_mr: '',
    price_text: '50',
    size_labels: '',
    photo_url: null,
    sold_out: false,
    popular: false,
  };
  ctx.appState.draftMenu.items.push(newItem);
  refreshDirtyState();
  ctx.renderAll();
}

function addNewCategory() {
  const cats = ctx.appState.draftMenu.categories;
  const newCat = {
    id: generateUuid(),
    position: cats.length + 1,
    icon: '🍽️',
    name_en: 'New Category',
    name_mr: '',
    note: '',
  };
  cats.push(newCat);
  refreshDirtyState();
  ctx.renderAll();
}

// =========================================================
// CLIENT-SIDE IMAGE COMPRESSION + UPLOAD WITH PROGRESS
// =========================================================
async function loadBitmap(file) {
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(file, { imageOrientation: 'from-image' });
    } catch {
      return await createImageBitmap(file);
    }
  }
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not read image'));
    };
    img.src = url;
  });
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality);
  });
}

async function compressImage(file) {
  const source = await loadBitmap(file);
  const srcW = source.width || source.naturalWidth;
  const srcH = source.height || source.naturalHeight;
  if (!srcW || !srcH) throw new Error('Invalid image dimensions');

  const canvas = document.createElement('canvas');
  const ctx2d = canvas.getContext('2d');

  const renderAtScale = async (maxEdge, mime, quality) => {
    const scale = Math.min(1, maxEdge / Math.max(srcW, srcH));
    canvas.width = Math.max(1, Math.round(srcW * scale));
    canvas.height = Math.max(1, Math.round(srcH * scale));
    ctx2d.clearRect(0, 0, canvas.width, canvas.height);
    ctx2d.drawImage(source, 0, 0, canvas.width, canvas.height);
    const blob = await canvasToBlob(canvas, mime, quality);
    if (blob && blob.type === mime) return blob;
    return canvasToBlob(canvas, 'image/jpeg', quality);
  };

  let bestBlob = await renderAtScale(MAX_EDGE_PX, 'image/webp', 0.86);
  const qualities = [0.8, 0.74, 0.68, 0.6, 0.52];
  for (const q of qualities) {
    if (bestBlob && bestBlob.size <= TARGET_PHOTO_BYTES) break;
    bestBlob = await renderAtScale(MAX_EDGE_PX, bestBlob?.type || 'image/webp', q);
  }

  for (const edge of [1024, 860, 720]) {
    if (bestBlob && bestBlob.size <= HARD_MAX_PHOTO_BYTES) break;
    bestBlob = await renderAtScale(edge, bestBlob?.type || 'image/webp', 0.68);
  }

  if (bestBlob && bestBlob.size > HARD_MAX_PHOTO_BYTES) {
    bestBlob = await renderAtScale(640, bestBlob.type || 'image/webp', 0.56);
  }

  if (typeof source.close === 'function') {
    source.close();
  }

  if (!bestBlob) throw new Error('Image compression failed');
  const ext = bestBlob.type === 'image/webp' ? 'webp' : 'jpg';
  return new File([bestBlob], `photo.${ext}`, { type: bestBlob.type });
}

function uploadCompressedPhoto(compressedFile, onProgress) {
  return new Promise((resolve, reject) => {
    if (!isSupabaseConfigured()) {
      reject(new Error('Configure Supabase in config.js to upload photos.'));
      return;
    }

    const formData = new FormData();
    formData.append('file', compressedFile);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', getFunctionUrl(), true);
    xhr.timeout = 35000;
    xhr.setRequestHeader('apikey', CONFIG.SUPABASE_ANON_KEY);
    xhr.setRequestHeader('Authorization', `Bearer ${CONFIG.SUPABASE_ANON_KEY}`);
    if (adminState.token) {
      xhr.setRequestHeader('x-admin-token', adminState.token);
    }

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable && onProgress) {
        const pct = Math.min(96, Math.round((ev.loaded / ev.total) * 90) + 6);
        onProgress(pct);
      }
    };

    xhr.onload = () => {
      let data = {};
      try {
        data = JSON.parse(xhr.responseText || '{}');
      } catch {}

      if (xhr.status === 401) {
        handleSessionExpired();
        const err = new Error('Your owner session expired. Please log in again.');
        err.status = 401;
        reject(err);
        return;
      }
      if (xhr.status >= 200 && xhr.status < 300 && data.photo_url) {
        if (onProgress) onProgress(100);
        resolve(data.photo_url);
      } else {
        const err = new Error(data.error || `Upload failed (${xhr.status})`);
        err.status = xhr.status;
        reject(err);
      }
    };

    xhr.ontimeout = () => reject(new Error('Photo upload timed out on slow internet. Please try again.'));
    xhr.onerror = () => reject(new Error('Network error while uploading photo'));
    xhr.send(formData);
  });
}

async function handlePhotoSelected(item, file) {
  if (!file) return;
  if (file.type && !file.type.startsWith('image/')) {
    ctx.showToast('Please choose an image file (JPG, PNG, or WebP).', 'error');
    return;
  }

  adminState.uploadingItemIds.set(item.id, 5);
  ctx.renderAll();

  try {
    let compressed;
    try {
      compressed = await compressImage(file);
    } catch {
      throw new Error('Could not read this photo. Try a JPG or PNG image.');
    }

    adminState.uploadingItemIds.set(item.id, 12);
    updateCardUploadBar(item.id, 12);

    const publicUrl = await uploadCompressedPhoto(compressed, (pct) => {
      adminState.uploadingItemIds.set(item.id, pct);
      updateCardUploadBar(item.id, pct);
    });

    if (item.photo_url) {
      adminState.pendingDeletes.add(item.photo_url);
    }
    adminState.newlyUploadedUrls.add(publicUrl);
    item.photo_url = publicUrl;
    refreshDirtyState();
    const sizeLabel =
      compressed.size >= 1024 * 1024
        ? `${(compressed.size / (1024 * 1024)).toFixed(2)} MB`
        : `${Math.round(compressed.size / 1024)} KB`;
    ctx.showToast(`Photo ready (${sizeLabel}) — click Save changes`, 'success');
  } catch (err) {
    ctx.showToast(toFriendlyError(err, 'upload the photo'), 'error');
  } finally {
    adminState.uploadingItemIds.delete(item.id);
    ctx.renderAll();
  }
}

function updateCardUploadBar(itemId, pct) {
  const card = ctx.els.menuSections.querySelector(`.menu-card[data-item-id="${itemId}"]`);
  if (!card) return;
  const fill = card.querySelector('.upload-progress-fill');
  const label = card.querySelector('.upload-progress-label');
  if (fill) fill.style.width = `${pct}%`;
  if (label) label.textContent = `Uploading ${pct}%`;
}

function animateFlipReorder(containerEl, selector, skipEl, moveFn) {
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const siblings = Array.from(containerEl.children).filter(
    (el) => el.matches(selector) && el !== skipEl,
  );
  if (reduced) {
    moveFn();
    return 0;
  }

  const firstRects = new Map();
  siblings.forEach((el) => firstRects.set(el, el.getBoundingClientRect()));

  moveFn();

  let anyAnimated = false;
  siblings.forEach((el) => {
    const first = firstRects.get(el);
    const last = el.getBoundingClientRect();
    if (!first || !last) return;
    const dx = first.left - last.left;
    const dy = first.top - last.top;
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
    anyAnimated = true;
    el.style.transition = 'none';
    el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
  });

  if (!anyAnimated) return 0;

  void containerEl.offsetHeight;

  requestAnimationFrame(() => {
    siblings.forEach((el) => {
      if (!el.style.transform) return;
      el.style.transition = 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)';
      el.style.transform = '';
      window.setTimeout(() => {
        el.style.transition = '';
      }, 220);
    });
  });

  return 210;
}

function attachSmoothDragHandle({
  handleEl,
  getItemEl,
  getContainerEl,
  selector,
  verticalOnly = false,
  makeGhostEl,
  onCommitOrder,
}) {
  handleEl.addEventListener('pointerdown', (startEvent) => {
    if (
      startEvent.button !== undefined &&
      startEvent.button !== 0 &&
      startEvent.pointerType === 'mouse'
    ) {
      return;
    }
    const itemEl = getItemEl();
    const containerEl = getContainerEl();
    if (!itemEl || !containerEl) return;

    startEvent.preventDefault();
    startEvent.stopPropagation();

    try {
      handleEl.setPointerCapture?.(startEvent.pointerId);
    } catch {}

    const startRect = itemEl.getBoundingClientRect();
    const startX = startEvent.clientX;
    const startY = startEvent.clientY;
    let lastX = startX;
    let lastY = startY;
    let lastSwapX = startX;
    let lastSwapY = startY;
    let swapLockUntil = 0;
    let moved = false;
    let active = true;

    const ghost = makeGhostEl ? makeGhostEl(itemEl, startRect) : itemEl.cloneNode(true);
    ghost.classList.add('drag-ghost');
    ghost.style.left = `${startRect.left}px`;
    ghost.style.top = `${startRect.top}px`;
    ghost.style.width = `${startRect.width}px`;
    ghost.style.transition = 'none';
    ghost.style.transform = 'translate3d(0, 0, 0) scale(1.02)';
    document.body.appendChild(ghost);

    itemEl.classList.add('is-drag-slot');

    const tryReorderAtPoint = (clientX, clientY, isFinal = false) => {
      const now = Date.now();
      if (now < swapLockUntil) return;
      if (moved && isFinal) return;

      const siblings = Array.from(containerEl.children).filter((el) => el.matches(selector));
      const fromIdx = siblings.indexOf(itemEl);
      if (fromIdx < 0) return;

      if (verticalOnly) {
        // Direction-aware edge threshold prevents unequal-height section ping-pong
        const prevEl = fromIdx > 0 ? siblings[fromIdx - 1] : null;
        const nextEl = fromIdx < siblings.length - 1 ? siblings[fromIdx + 1] : null;

        if (prevEl && (!moved || clientY < lastSwapY - 8)) {
          const pr = prevEl.getBoundingClientRect();
          const triggerY = pr.bottom - Math.min(52, pr.height * 0.25);
          if (clientY <= triggerY) {
            moved = true;
            lastSwapX = clientX;
            lastSwapY = clientY;
            const lockMs = animateFlipReorder(containerEl, selector, itemEl, () => {
              containerEl.insertBefore(itemEl, prevEl);
            });
            swapLockUntil = now + Math.max(lockMs, 180);
            return;
          }
        }

        if (nextEl && (!moved || clientY > lastSwapY + 8)) {
          const nr = nextEl.getBoundingClientRect();
          const triggerY = nr.top + Math.min(52, nr.height * 0.25);
          if (clientY >= triggerY) {
            moved = true;
            lastSwapX = clientX;
            lastSwapY = clientY;
            const lockMs = animateFlipReorder(containerEl, selector, itemEl, () => {
              containerEl.insertBefore(itemEl, nextEl.nextSibling);
            });
            swapLockUntil = now + Math.max(lockMs, 180);
          }
        }
        return;
      }

      // 2D grid items: require pointer inside inner 76% of target sibling + deadzone after swap
      if (moved && Math.hypot(clientX - lastSwapX, clientY - lastSwapY) < 12) {
        return;
      }

      let targetEl = null;
      for (const sib of siblings) {
        if (sib === itemEl) continue;
        const r = sib.getBoundingClientRect();
        const padX = isFinal ? 0 : r.width * 0.12;
        const padY = isFinal ? 0 : r.height * 0.12;
        if (
          clientX >= r.left + padX &&
          clientX <= r.right - padX &&
          clientY >= r.top + padY &&
          clientY <= r.bottom - padY
        ) {
          targetEl = sib;
          break;
        }
      }

      if (!targetEl) return;
      const toIdx = siblings.indexOf(targetEl);
      if (toIdx < 0 || toIdx === fromIdx) return;

      moved = true;
      lastSwapX = clientX;
      lastSwapY = clientY;
      const lockMs = animateFlipReorder(containerEl, selector, itemEl, () => {
        if (fromIdx < toIdx) {
          containerEl.insertBefore(itemEl, targetEl.nextSibling);
        } else {
          containerEl.insertBefore(itemEl, targetEl);
        }
      });
      swapLockUntil = now + Math.max(lockMs, 180);
    };

    let rafId = 0;
    const tickFrame = () => {
      if (!active) return;
      const dx = verticalOnly ? 0 : lastX - startX;
      const dy = lastY - startY;
      ghost.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(1.02)`;

      if (lastY < 96) {
        window.scrollBy(0, -8);
      } else if (lastY > window.innerHeight - 96) {
        window.scrollBy(0, 8);
      }
      rafId = requestAnimationFrame(tickFrame);
    };
    rafId = requestAnimationFrame(tickFrame);

    const onMove = (moveEvent) => {
      lastX = moveEvent.clientX;
      lastY = moveEvent.clientY;
      tryReorderAtPoint(lastX, lastY, false);
    };

    const cleanup = () => {
      active = false;
      if (rafId) cancelAnimationFrame(rafId);
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onEnd);
      document.removeEventListener('pointercancel', onEnd);
      ghost.remove();
      itemEl.classList.remove('is-drag-slot');
    };

    const onEnd = (endEvent) => {
      if (endEvent && typeof endEvent.clientX === 'number') {
        tryReorderAtPoint(endEvent.clientX, endEvent.clientY, true);
      }
      cleanup();
      if (moved) {
        const finalOrder = Array.from(containerEl.children).filter((el) => el.matches(selector));
        onCommitOrder(finalOrder);
      }
    };

    document.addEventListener('pointermove', onMove);
    document.addEventListener('pointerup', onEnd);
    document.addEventListener('pointercancel', onEnd);
  });
}

function commitCategoryOrder(orderedSectionEls) {
  const idOrder = orderedSectionEls.map((el) => el.dataset.categoryId).filter(Boolean);
  const posMap = new Map(idOrder.map((id, idx) => [id, idx + 1]));
  ctx.appState.draftMenu.categories.forEach((c) => {
    if (posMap.has(c.id)) c.position = posMap.get(c.id);
  });
  ctx.appState.draftMenu.categories.sort((a, b) => (a.position || 0) - (b.position || 0));
  refreshDirtyState();
  ctx.renderAll();
}

function commitItemOrder(categoryId, orderedCardEls) {
  const idOrder = orderedCardEls.map((el) => el.dataset.itemId).filter(Boolean);
  const posMap = new Map(idOrder.map((id, idx) => [id, idx + 1]));
  ctx.appState.draftMenu.items.forEach((item) => {
    if (item.category_id === categoryId && posMap.has(item.id)) {
      item.position = posMap.get(item.id);
    }
  });
  refreshDirtyState();
  ctx.renderAll();
}

// =========================================================
// ADMIN INLINE DOM HOOKS (CALLED BY app.js IN EDIT MODE)
// =========================================================
const adminHooks = {
  renderCategoryEditHeader(section, cat, catIdx, totalCats) {
    const bar = document.createElement('div');
    bar.className = 'owner-cat-bar';

    const row1 = document.createElement('div');
    row1.className = 'owner-cat-fields';

    const iconInput = document.createElement('input');
    iconInput.type = 'text';
    iconInput.className = 'inline-edit-input';
    iconInput.maxLength = 6;
    iconInput.value = cat.icon || '🍽️';
    iconInput.setAttribute('aria-label', 'Category icon');
    iconInput.addEventListener('input', () => {
      cat.icon = iconInput.value;
      syncChipLabel(cat);
      refreshDirtyState();
    });

    const nameEnInput = document.createElement('input');
    nameEnInput.type = 'text';
    nameEnInput.className = 'inline-edit-input';
    nameEnInput.maxLength = 60;
    nameEnInput.value = cat.name_en || '';
    nameEnInput.placeholder = 'Category English name';
    nameEnInput.setAttribute('aria-label', 'Category English name');
    nameEnInput.addEventListener('input', () => {
      cat.name_en = nameEnInput.value;
      syncChipLabel(cat);
      refreshDirtyState();
    });

    row1.append(iconInput, nameEnInput);

    const row2 = document.createElement('div');
    row2.className = 'owner-cat-fields-2';

    const nameMrInput = document.createElement('input');
    nameMrInput.type = 'text';
    nameMrInput.className = 'inline-edit-input';
    nameMrInput.lang = 'mr';
    nameMrInput.maxLength = 80;
    nameMrInput.value = cat.name_mr || '';
    nameMrInput.placeholder = 'मराठी नाव';
    nameMrInput.setAttribute('aria-label', 'Category Marathi name');
    nameMrInput.addEventListener('input', () => {
      cat.name_mr = nameMrInput.value;
      refreshDirtyState();
    });

    const noteInput = document.createElement('input');
    noteInput.type = 'text';
    noteInput.className = 'inline-edit-input';
    noteInput.maxLength = 30;
    noteInput.value = cat.note || '';
    noteInput.placeholder = 'Note (e.g. 7" / 10")';
    noteInput.setAttribute('aria-label', 'Category note');
    noteInput.addEventListener('input', () => {
      cat.note = noteInput.value;
      refreshDirtyState();
    });

    row2.append(nameMrInput, noteInput);

    const actions = document.createElement('div');
    actions.className = 'owner-cat-actions';

    const leftGroup = document.createElement('div');
    leftGroup.style.display = 'flex';
    leftGroup.style.gap = '6px';

    const dragBtn = document.createElement('button');
    dragBtn.type = 'button';
    dragBtn.className = 'mini-action-btn drag-handle-btn';
    dragBtn.textContent = '⋮⋮';
    dragBtn.setAttribute('aria-label', `Drag to reorder ${cat.name_en || 'category'}`);
    attachSmoothDragHandle({
      handleEl: dragBtn,
      getItemEl: () => section,
      getContainerEl: () => ctx.els.menuSections,
      selector: '.menu-section',
      verticalOnly: true,
      makeGhostEl: (secEl) => {
        const catBar = secEl.querySelector('.owner-cat-bar');
        const clone = (catBar || secEl).cloneNode(true);
        clone.style.background = 'var(--surface-raised)';
        return clone;
      },
      onCommitOrder: commitCategoryOrder,
    });

    const numSpan = document.createElement('span');
    numSpan.className = 'section-num';
    numSpan.textContent = String(catIdx + 1).padStart(2, '0');

    const upBtn = document.createElement('button');
    upBtn.type = 'button';
    upBtn.className = 'mini-action-btn';
    upBtn.textContent = '↑';
    upBtn.disabled = catIdx === 0;
    upBtn.setAttribute('aria-label', `Move ${cat.name_en} up`);
    upBtn.addEventListener('click', () => moveCategory(cat.id, -1));

    const downBtn = document.createElement('button');
    downBtn.type = 'button';
    downBtn.className = 'mini-action-btn';
    downBtn.textContent = '↓';
    downBtn.disabled = catIdx === totalCats - 1;
    downBtn.setAttribute('aria-label', `Move ${cat.name_en} down`);
    downBtn.addEventListener('click', () => moveCategory(cat.id, 1));

    leftGroup.append(dragBtn, numSpan, upBtn, downBtn);

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'mini-action-btn is-active-danger';
    delBtn.textContent = '🗑 Delete';
    delBtn.setAttribute('aria-label', `Delete category ${cat.name_en}`);
    delBtn.addEventListener('click', () => deleteCategoryWithConfirm(cat));

    actions.append(leftGroup, delBtn);
    bar.append(row1, row2, actions);
    section.appendChild(bar);
  },

  attachCardMediaControls(mediaWrap, item) {
    const overlay = document.createElement('div');
    overlay.className = 'card-edit-overlay';

    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.hidden = true;
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      fileInput.value = '';
      if (file) handlePhotoSelected(item, file);
    });

    const camBtn = document.createElement('button');
    camBtn.type = 'button';
    camBtn.className = 'photo-action-pill';
    camBtn.textContent = item.photo_url ? '📷 Replace' : '📷 Photo';
    camBtn.setAttribute('aria-label', `Upload photo for ${item.name_en}`);
    camBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      fileInput.click();
    });

    overlay.append(fileInput, camBtn);

    if (item.photo_url) {
      const rmBtn = document.createElement('button');
      rmBtn.type = 'button';
      rmBtn.className = 'photo-action-pill';
      rmBtn.textContent = '✕';
      rmBtn.setAttribute('aria-label', `Remove photo for ${item.name_en}`);
      rmBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        adminState.pendingDeletes.add(item.photo_url);
        item.photo_url = null;
        refreshDirtyState();
        ctx.renderAll();
      });
      overlay.appendChild(rmBtn);
    }

    mediaWrap.appendChild(overlay);

    if (adminState.uploadingItemIds.has(item.id)) {
      const pct = adminState.uploadingItemIds.get(item.id) || 10;
      const prog = document.createElement('div');
      prog.className = 'upload-progress-overlay';

      const lbl = document.createElement('span');
      lbl.className = 'upload-progress-label';
      lbl.textContent = `Uploading ${pct}%`;

      const track = document.createElement('div');
      track.className = 'upload-progress-track';
      const fill = document.createElement('div');
      fill.className = 'upload-progress-fill';
      fill.style.width = `${pct}%`;
      track.appendChild(fill);

      prog.append(lbl, track);
      mediaWrap.appendChild(prog);
    }
  },

  renderItemEditBody(body, item, category) {
    const form = document.createElement('div');
    form.className = 'owner-item-form';

    const enInput = document.createElement('input');
    enInput.type = 'text';
    enInput.className = 'owner-item-input';
    enInput.value = item.name_en || '';
    enInput.placeholder = 'Item name';
    enInput.setAttribute('aria-label', 'Item English name');
    enInput.addEventListener('input', () => {
      item.name_en = enInput.value;
      refreshDirtyState();
    });

    const mrInput = document.createElement('input');
    mrInput.type = 'text';
    mrInput.className = 'owner-item-input';
    mrInput.lang = 'mr';
    mrInput.value = item.name_mr || '';
    mrInput.placeholder = 'मराठी नाव';
    mrInput.setAttribute('aria-label', 'Item Marathi name');
    mrInput.addEventListener('input', () => {
      item.name_mr = mrInput.value;
      refreshDirtyState();
    });

    const priceGrid = document.createElement('div');
    priceGrid.className = 'owner-item-price-grid';

    const priceInput = document.createElement('input');
    priceInput.type = 'text';
    priceInput.className = 'owner-item-input';
    priceInput.value = item.price_text || '';
    priceInput.placeholder = 'Price (e.g. 50 or 99/149)';
    priceInput.setAttribute('aria-label', 'Item price');
    priceInput.addEventListener('input', () => {
      item.price_text = priceInput.value;
      refreshDirtyState();
    });

    const sizeInput = document.createElement('input');
    sizeInput.type = 'text';
    sizeInput.className = 'owner-item-input';
    sizeInput.value = item.size_labels || '';
    sizeInput.placeholder = 'Sizes e.g. 7"|10"';
    sizeInput.setAttribute('aria-label', 'Item size labels');
    sizeInput.addEventListener('input', () => {
      item.size_labels = sizeInput.value;
      refreshDirtyState();
    });

    priceGrid.append(priceInput, sizeInput);

    // Toggles: Sold out + Popular
    const toggles = document.createElement('div');
    toggles.className = 'owner-item-toggles';

    const soldBtn = document.createElement('button');
    soldBtn.type = 'button';
    soldBtn.className = `mini-action-btn ${item.sold_out ? 'is-active-danger' : ''}`.trim();
    soldBtn.textContent = item.sold_out ? 'Sold out' : 'In stock';
    soldBtn.setAttribute('aria-pressed', String(Boolean(item.sold_out)));
    soldBtn.addEventListener('click', () => {
      item.sold_out = !item.sold_out;
      refreshDirtyState();
      ctx.renderAll();
    });

    const popBtn = document.createElement('button');
    popBtn.type = 'button';
    popBtn.className = `mini-action-btn ${item.popular ? 'is-active-gold' : ''}`.trim();
    popBtn.textContent = item.popular ? '⭐ Popular' : '☆ Popular';
    popBtn.setAttribute('aria-pressed', String(Boolean(item.popular)));
    popBtn.addEventListener('click', () => {
      item.popular = !item.popular;
      refreshDirtyState();
      ctx.renderAll();
    });

    toggles.append(soldBtn, popBtn);

    // Reorder + Delete
    const catItems = ctx.appState.draftMenu.items
      .filter((i) => i.category_id === category.id)
      .sort((a, b) => (a.position || 0) - (b.position || 0));
    const idxInCat = catItems.findIndex((i) => i.id === item.id);

    const orderRow = document.createElement('div');
    orderRow.className = 'owner-item-order-row';

    const dragBtn = document.createElement('button');
    dragBtn.type = 'button';
    dragBtn.className = 'mini-action-btn drag-handle-btn';
    dragBtn.textContent = '⋮⋮';
    dragBtn.setAttribute('aria-label', `Drag to reorder ${item.name_en}`);
    attachSmoothDragHandle({
      handleEl: dragBtn,
      getItemEl: () => orderRow.closest('.menu-card'),
      getContainerEl: () => orderRow.closest('.menu-grid'),
      selector: '.menu-card',
      onCommitOrder: (orderedCards) => commitItemOrder(category.id, orderedCards),
    });

    const upBtn = document.createElement('button');
    upBtn.type = 'button';
    upBtn.className = 'mini-action-btn';
    upBtn.textContent = '↑';
    upBtn.disabled = idxInCat === 0;
    upBtn.setAttribute('aria-label', `Move ${item.name_en} earlier`);
    upBtn.addEventListener('click', () => moveItem(category.id, item.id, -1));

    const downBtn = document.createElement('button');
    downBtn.type = 'button';
    downBtn.className = 'mini-action-btn';
    downBtn.textContent = '↓';
    downBtn.disabled = idxInCat === catItems.length - 1;
    downBtn.setAttribute('aria-label', `Move ${item.name_en} later`);
    downBtn.addEventListener('click', () => moveItem(category.id, item.id, 1));

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'mini-action-btn is-active-danger';
    delBtn.textContent = '🗑';
    delBtn.setAttribute('aria-label', `Delete ${item.name_en}`);
    delBtn.addEventListener('click', () => deleteItemWithConfirm(item));

    orderRow.append(dragBtn, upBtn, downBtn, delBtn);

    form.append(enInput, mrInput, priceGrid, toggles, orderRow);
    body.appendChild(form);
  },

  renderCategoryFooter(section, cat) {
    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'btn-add-item-card';
    addBtn.textContent = `＋ Add item to ${cat.name_en || 'category'}`;
    addBtn.addEventListener('click', () => addNewItem(cat.id));
    section.appendChild(addBtn);
  },
};

// =========================================================
// SAVE / DISCARD / LOGOUT
// =========================================================
async function handleSaveChanges() {
  if (adminState.isSaving || !adminState.isDirty) return;

  const draft = ctx.appState.draftMenu;
  // Normalize positions cleanly before saving
  const categories = [...draft.categories]
    .sort((a, b) => (a.position || 0) - (b.position || 0))
    .map((c, idx) => ({
      ...c,
      position: idx + 1,
      name_en: String(c.name_en || '').trim() || 'Untitled',
      name_mr: String(c.name_mr || '').trim(),
      icon: String(c.icon || '🍽️').trim() || '🍽️',
      note: String(c.note || '').trim(),
    }));

  const items = [];
  categories.forEach((cat) => {
    const catItems = draft.items
      .filter((i) => i.category_id === cat.id)
      .sort((a, b) => (a.position || 0) - (b.position || 0));
    catItems.forEach((item, idx) => {
      items.push({
        ...item,
        position: idx + 1,
        name_en: String(item.name_en || '').trim() || 'Item',
        name_mr: String(item.name_mr || '').trim(),
        price_text: String(item.price_text || '').trim() || '0',
        size_labels: String(item.size_labels || '').trim(),
        photo_url: item.photo_url || null,
        sold_out: Boolean(item.sold_out),
        popular: Boolean(item.popular),
      });
    });
  });

  const normalizedDraft = {
    settings: { ...draft.settings },
    categories,
    items,
  };

  adminState.isSaving = true;
  modalEls.btnSave.textContent = 'Saving...';
  refreshDirtyState();

  try {
    await callAdminJson(
      {
        action: 'save-menu',
        settings: normalizedDraft.settings,
        categories: normalizedDraft.categories,
        items: normalizedDraft.items,
        deletePhotoUrls: Array.from(adminState.pendingDeletes),
      },
      true,
    );

    ctx.appState.savedMenu = ctx.cloneMenu(normalizedDraft);
    ctx.appState.draftMenu = ctx.cloneMenu(normalizedDraft);
    ctx.writeCachedMenu(normalizedDraft);
    adminState.pendingDeletes.clear();
    adminState.newlyUploadedUrls.clear();
    refreshDirtyState();
    ctx.renderAll();
    ctx.showToast('Menu saved!', 'success');
  } catch (err) {
    ctx.showToast(toFriendlyError(err, 'save your menu changes'), 'error');
    window.setTimeout(() => {
      modalEls.saveStatusText.textContent = 'Save failed — edits kept. Tap Save to retry.';
      modalEls.saveStatusText.classList.add('is-error');
    }, 0);
  } finally {
    adminState.isSaving = false;
    modalEls.btnSave.textContent = 'Save changes';
    modalEls.btnDiscard.disabled = !adminState.isDirty;
    modalEls.btnSave.disabled = !adminState.isDirty;
  }
}

async function handleDiscardChanges() {
  if (!adminState.isDirty) return;
  const ok = await ctx.showConfirm({
    title: 'Discard unsaved changes?',
    message: 'All edits since your last save will be lost.',
    confirmLabel: 'Discard',
    danger: true,
  });
  if (!ok) return;

  if (adminState.newlyUploadedUrls.size > 0 && adminState.token) {
    callAdminJson(
      { action: 'delete-photos', photoUrls: Array.from(adminState.newlyUploadedUrls) },
      true,
    ).catch(() => {});
  }

  ctx.appState.draftMenu = ctx.cloneMenu(ctx.appState.savedMenu);
  adminState.pendingDeletes.clear();
  adminState.newlyUploadedUrls.clear();
  refreshDirtyState();
  ctx.renderAll();
  ctx.showToast('Changes discarded');
}

async function handleLogout() {
  if (adminState.isDirty) {
    const ok = await ctx.showConfirm({
      title: 'Unsaved changes',
      message: 'You have unsaved edits. Log out and discard them?',
      confirmLabel: 'Log out',
      danger: true,
    });
    if (!ok) return;
  }

  if (adminState.newlyUploadedUrls.size > 0 && adminState.token) {
    callAdminJson(
      { action: 'delete-photos', photoUrls: Array.from(adminState.newlyUploadedUrls) },
      true,
    ).catch(() => {});
  }

  clearSession();
  exitEditMode(true);
  ctx.showToast('Logged out of owner mode');
}

// =========================================================
// QR CODE GENERATOR TOOL (CDN PINNED qrcode-generator@1.4.4)
// =========================================================
function loadQrLibrary() {
  if (typeof window.qrcode === 'function') return Promise.resolve(window.qrcode);
  if (!qrLibPromise) {
    qrLibPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = QR_CDN_URL;
      script.async = true;
      script.onload = () => {
        if (typeof window.qrcode === 'function') resolve(window.qrcode);
        else reject(new Error('QR library failed to initialize'));
      };
      script.onerror = () => {
        qrLibPromise = null;
        reject(new Error('Could not load the QR code maker (check your internet connection).'));
      };
      document.head.appendChild(script);
    });
  }
  return qrLibPromise;
}

function loadCafeLogoImage() {
  if (!logoImgPromise) {
    logoImgPromise = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Could not load cafe logo'));
      img.src = 'assets/logo.png';
    });
  }
  return logoImgPromise;
}

async function drawQrToCanvas(canvas, url, sizePx, includeLogo) {
  const qrFactory = await loadQrLibrary();
  const qr = qrFactory(0, 'H');
  qr.addData(url);
  qr.make();

  const count = qr.getModuleCount();
  const quietModules = 4;
  const totalModules = count + quietModules * 2;

  canvas.width = sizePx;
  canvas.height = sizePx;
  const c = canvas.getContext('2d');

  // Solid white background with quiet zone
  c.fillStyle = '#ffffff';
  c.fillRect(0, 0, sizePx, sizePx);

  const cellSize = sizePx / totalModules;
  c.fillStyle = '#111111';

  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      if (qr.isDark(row, col)) {
        const x = Math.floor((col + quietModules) * cellSize);
        const y = Math.floor((row + quietModules) * cellSize);
        const w = Math.ceil((col + quietModules + 1) * cellSize) - x;
        const h = Math.ceil((row + quietModules + 1) * cellSize) - y;
        c.fillRect(x, y, w, h);
      }
    }
  }

  if (includeLogo) {
    try {
      const logo = await loadCafeLogoImage();
      const logoDiameter = Math.round(sizePx * 0.21);
      const center = sizePx / 2;
      const radius = logoDiameter / 2;

      // White halo + gold ring around logo so QR modules stay cleanly separated
      c.save();
      c.beginPath();
      c.arc(center, center, radius + Math.round(sizePx * 0.016), 0, Math.PI * 2);
      c.fillStyle = '#ffffff';
      c.fill();

      c.beginPath();
      c.arc(center, center, radius + Math.round(sizePx * 0.007), 0, Math.PI * 2);
      c.fillStyle = '#f2b632';
      c.fill();

      c.beginPath();
      c.arc(center, center, radius, 0, Math.PI * 2);
      c.clip();
      c.drawImage(logo, center - radius, center - radius, logoDiameter, logoDiameter);
      c.restore();
    } catch {
      // If logo fails to load, QR still renders validly without it
    }
  }
}

async function updateQrPreview() {
  const url = modalEls.qrUrlInput.value.trim();
  if (!url) {
    modalEls.qrErr.hidden = false;
    modalEls.qrErr.textContent = 'Enter a menu URL to generate the QR code.';
    return;
  }
  modalEls.qrErr.hidden = true;
  try {
    await drawQrToCanvas(modalEls.qrCanvas, url, 280, modalEls.qrLogoToggle.checked);
  } catch (err) {
    modalEls.qrErr.hidden = false;
    modalEls.qrErr.textContent = toFriendlyError(err, 'create the QR code');
  }
}

function openQrModal() {
  if (!modalEls.qrUrlInput.value) {
    modalEls.qrUrlInput.value = `${window.location.origin}${window.location.pathname}`;
  }
  modalEls.qrModal.hidden = false;
  document.body.classList.add('modal-open');
  updateQrPreview();
  window.setTimeout(() => modalEls.qrUrlInput.focus(), 30);
}

function closeQrModal() {
  modalEls.qrModal.hidden = true;
  if (modalEls.loginModal.hidden && ctx.els.confirmModal.hidden && ctx.els.lightbox.hidden) {
    document.body.classList.remove('modal-open');
  }
}

async function downloadQrPng() {
  const url = modalEls.qrUrlInput.value.trim();
  if (!url) {
    modalEls.qrErr.hidden = false;
    modalEls.qrErr.textContent = 'Enter a menu URL first.';
    return;
  }
  modalEls.btnQrDownload.disabled = true;
  modalEls.btnQrDownload.textContent = 'Preparing...';
  try {
    const offscreen = document.createElement('canvas');
    await drawQrToCanvas(offscreen, url, 1024, modalEls.qrLogoToggle.checked);
    const blob = await canvasToBlob(offscreen, 'image/png', 1);
    if (!blob) throw new Error('Could not export QR image');
    const objectUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = objectUrl;
    a.download = 'shree-foodies-menu-qr.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
    ctx.showToast('Downloaded 1024px QR PNG', 'success');
  } catch (err) {
    ctx.showToast(toFriendlyError(err, 'download the QR image'), 'error');
  } finally {
    modalEls.btnQrDownload.disabled = false;
    modalEls.btnQrDownload.textContent = 'Download PNG (1024px)';
  }
}

// =========================================================
// INITIALIZATION & EVENT BINDINGS
// =========================================================
export function initAdmin(sharedCtx) {
  if (ctx) return;
  ctx = sharedCtx;
  ctx.appState.adminHooks = adminHooks;

  // Bind global inline settings inputs
  ctx.els.taglineInput.addEventListener('input', () => {
    ctx.appState.draftMenu.settings.tagline = ctx.els.taglineInput.value;
    refreshDirtyState();
  });
  ctx.els.phoneInput.addEventListener('input', () => {
    ctx.appState.draftMenu.settings.phone = ctx.els.phoneInput.value;
    refreshDirtyState();
  });
  ctx.els.bannerNoteInput.addEventListener('input', () => {
    ctx.appState.draftMenu.settings.banner_note = ctx.els.bannerNoteInput.value;
    refreshDirtyState();
  });
  ctx.els.footerTextInput.addEventListener('input', () => {
    ctx.appState.draftMenu.settings.footer_text = ctx.els.footerTextInput.value;
    refreshDirtyState();
  });

  // Top/Bottom Owner Bars
  modalEls.btnAddCategory.addEventListener('click', addNewCategory);
  modalEls.btnSave.addEventListener('click', handleSaveChanges);
  modalEls.btnDiscard.addEventListener('click', handleDiscardChanges);
  modalEls.btnLogout.addEventListener('click', handleLogout);
  modalEls.btnQrTool.addEventListener('click', openQrModal);

  // Login Modal
  modalEls.loginForm.addEventListener('submit', handleLoginSubmit);
  modalEls.togglePwBtn.addEventListener('click', () => {
    const showing = modalEls.pwInput.type === 'text';
    modalEls.pwInput.type = showing ? 'password' : 'text';
    modalEls.togglePwBtn.setAttribute('aria-pressed', String(!showing));
    modalEls.togglePwBtn.textContent = showing ? '👁' : '🙈';
  });
  modalEls.loginModal.querySelectorAll('[data-close-login]').forEach((el) => {
    el.addEventListener('click', closeLoginModal);
  });

  // QR Modal
  modalEls.qrUrlInput.addEventListener('input', updateQrPreview);
  modalEls.qrLogoToggle.addEventListener('change', updateQrPreview);
  modalEls.btnQrDownload.addEventListener('click', downloadQrPng);
  modalEls.qrModal.querySelectorAll('[data-close-qr]').forEach((el) => {
    el.addEventListener('click', closeQrModal);
  });

  // Escape closes open login or QR modals
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!modalEls.loginModal.hidden) {
      e.preventDefault();
      closeLoginModal();
    } else if (!modalEls.qrModal.hidden) {
      e.preventDefault();
      closeQrModal();
    }
  });

  // Warn before leaving page with unsaved changes
  window.addEventListener('beforeunload', (e) => {
    if (ctx.appState.isEditing && adminState.isDirty) {
      e.preventDefault();
      e.returnValue = '';
    }
  });
}

export function handleOwnerTrigger() {
  if (ctx?.appState?.isEditing) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  openLoginModal();
}

export async function restoreSessionIfValid() {
  try {
    const token = sessionStorage.getItem(ADMIN_TOKEN_KEY);
    const exp = Number(sessionStorage.getItem(ADMIN_EXP_KEY) || '0');
    if (!token || (exp && exp <= Date.now())) {
      clearSession();
      return;
    }

    adminState.token = token;
    adminState.expiresAt = exp;

    if (isSupabaseConfigured()) {
      const res = await callAdminJson({ action: 'verify' }, true);
      if (res?.expiresAt) {
        saveSession(token, res.expiresAt);
      }
    }
    scheduleExpiryTimer();
    enterEditMode();
  } catch {
    clearSession();
  }
}
