import { CONFIG, isSupabaseConfigured } from './config.js';

const CACHE_KEY = 'sfc_menu_cache_v1';
const ADMIN_TOKEN_KEY = 'sfc_admin_token';

// Exact Seed Data fallback (used only when unconfigured or offline with empty cache)
export const SEED_MENU = {
  settings: {
    id: 1,
    name: 'Shree Foodies Cafe',
    tagline: 'Good Food · Good Mood',
    phone: '7219870156',
    instagram: 'shree.foodies',
    banner_note: 'Extra Cheese for all +₹10 | सर्वांसाठी एक्स्ट्रा चीज +₹10',
    footer_text: 'Tasty Bites… Happy Vibes! | Thank You! Visit Again',
  },
  categories: [
    { id: '11111111-1111-4111-8111-111111111101', position: 1, icon: '☕', name_en: 'Chai & Snacks', name_mr: 'चाय अँड स्नॅक्स', note: '' },
    { id: '11111111-1111-4111-8111-111111111102', position: 2, icon: '🍟', name_en: 'Snacks & Bites', name_mr: 'स्नॅक्स अँड बाइट्स', note: '' },
    { id: '11111111-1111-4111-8111-111111111103', position: 3, icon: '🍕', name_en: 'Pizzas', name_mr: 'पिझ्झा', note: '7" / 10"' },
    { id: '11111111-1111-4111-8111-111111111104', position: 4, icon: '🌯', name_en: 'Rolls', name_mr: 'रोल्स', note: '' },
    { id: '11111111-1111-4111-8111-111111111105', position: 5, icon: '🥤', name_en: 'Cold Drinks', name_mr: 'कोल्ड ड्रिंक्स', note: '' },
    { id: '11111111-1111-4111-8111-111111111106', position: 6, icon: '🥛', name_en: 'Cold Coffee & Shakes', name_mr: 'कोल्ड कॉफी अँड शेक्स', note: '' },
  ],
  items: [
    // 01. Chai & Snacks
    { id: '21111111-1111-4111-8111-111111110101', category_id: '11111111-1111-4111-8111-111111111101', position: 1, name_en: 'Chai', name_mr: 'चाय', price_text: '10', size_labels: '', photo_url: null, sold_out: false, popular: true },
    { id: '21111111-1111-4111-8111-111111110102', category_id: '11111111-1111-4111-8111-111111111101', position: 2, name_en: 'Coffee', name_mr: 'कॉफी', price_text: '15', size_labels: '', photo_url: null, sold_out: false, popular: false },
    { id: '21111111-1111-4111-8111-111111110103', category_id: '11111111-1111-4111-8111-111111111101', position: 3, name_en: 'Doodh', name_mr: 'दूध', price_text: '20', size_labels: '', photo_url: null, sold_out: false, popular: false },
    { id: '21111111-1111-4111-8111-111111110104', category_id: '11111111-1111-4111-8111-111111111101', position: 4, name_en: 'Doodh Dabba', name_mr: 'दूध डब्बा', price_text: '50', size_labels: '', photo_url: null, sold_out: false, popular: false },
    { id: '21111111-1111-4111-8111-111111110105', category_id: '11111111-1111-4111-8111-111111111101', position: 5, name_en: 'Chai Dabba', name_mr: 'चाय डब्बा', price_text: '40', size_labels: '', photo_url: null, sold_out: false, popular: false },
    { id: '21111111-1111-4111-8111-111111110106', category_id: '11111111-1111-4111-8111-111111111101', position: 6, name_en: 'Bun Maska', name_mr: 'बन मस्का', price_text: '30', size_labels: '', photo_url: null, sold_out: false, popular: false },
    { id: '21111111-1111-4111-8111-111111110107', category_id: '11111111-1111-4111-8111-111111111101', position: 7, name_en: 'Bun Maska with Doodh', name_mr: 'बन मस्का विथ दूध', price_text: '50', size_labels: '', photo_url: null, sold_out: false, popular: false },
    { id: '21111111-1111-4111-8111-111111110108', category_id: '11111111-1111-4111-8111-111111111101', position: 8, name_en: 'Bun Maska with Chai', name_mr: 'बन मस्का विथ चाय', price_text: '40', size_labels: '', photo_url: null, sold_out: false, popular: false },

    // 02. Snacks & Bites
    { id: '21111111-1111-4111-8111-111111110201', category_id: '11111111-1111-4111-8111-111111111102', position: 1, name_en: 'Plain Maggi', name_mr: 'प्लेन मॅगी', price_text: '40', size_labels: '', photo_url: null, sold_out: false, popular: false },
    { id: '21111111-1111-4111-8111-111111110202', category_id: '11111111-1111-4111-8111-111111111102', position: 2, name_en: 'Cheese Maggi', name_mr: 'चीज मॅगी', price_text: '50', size_labels: '', photo_url: null, sold_out: false, popular: true },
    { id: '21111111-1111-4111-8111-111111110203', category_id: '11111111-1111-4111-8111-111111111102', position: 3, name_en: 'French Fries', name_mr: 'फ्रेंच फ्राईज', price_text: '50', size_labels: '', photo_url: null, sold_out: false, popular: false },
    { id: '21111111-1111-4111-8111-111111110204', category_id: '11111111-1111-4111-8111-111111111102', position: 4, name_en: 'Peri Peri Fries', name_mr: 'पेरी पेरी फ्राईज', price_text: '60', size_labels: '', photo_url: null, sold_out: false, popular: false },
    { id: '21111111-1111-4111-8111-111111110205', category_id: '11111111-1111-4111-8111-111111111102', position: 5, name_en: 'Veg Momos', name_mr: 'व्हेज मोमोज', price_text: '60', size_labels: '', photo_url: null, sold_out: false, popular: false },
    { id: '21111111-1111-4111-8111-111111110206', category_id: '11111111-1111-4111-8111-111111111102', position: 6, name_en: 'Baby Corn Momos', name_mr: 'बेबी कॉर्न मोमोज', price_text: '70', size_labels: '', photo_url: null, sold_out: false, popular: false },
    { id: '21111111-1111-4111-8111-111111110207', category_id: '11111111-1111-4111-8111-111111111102', position: 7, name_en: 'Paneer Momos', name_mr: 'पनीर मोमोज', price_text: '80', size_labels: '', photo_url: null, sold_out: false, popular: false },
    { id: '21111111-1111-4111-8111-111111110208', category_id: '11111111-1111-4111-8111-111111111102', position: 8, name_en: 'Cheese Corn Momos', name_mr: 'चीज कॉर्न मोमोज', price_text: '90', size_labels: '', photo_url: null, sold_out: false, popular: false },
    { id: '21111111-1111-4111-8111-111111110209', category_id: '11111111-1111-4111-8111-111111111102', position: 9, name_en: 'Veg Burger', name_mr: 'व्हेज बर्गर', price_text: '60', size_labels: '', photo_url: null, sold_out: false, popular: false },
    { id: '21111111-1111-4111-8111-111111110210', category_id: '11111111-1111-4111-8111-111111111102', position: 10, name_en: 'Aalu Tikki Burger', name_mr: 'आलू टिक्की बर्गर', price_text: '60', size_labels: '', photo_url: null, sold_out: false, popular: false },

    // 03. Pizzas
    { id: '21111111-1111-4111-8111-111111110301', category_id: '11111111-1111-4111-8111-111111111103', position: 1, name_en: 'Classic Cheese', name_mr: 'क्लासिक चीज', price_text: '99/149', size_labels: '7"|10"', photo_url: null, sold_out: false, popular: false },
    { id: '21111111-1111-4111-8111-111111110302', category_id: '11111111-1111-4111-8111-111111111103', position: 2, name_en: 'Baby Corn Delight', name_mr: 'बेबी कॉर्न डिलाईट', price_text: '129/179', size_labels: '7"|10"', photo_url: null, sold_out: false, popular: false },
    { id: '21111111-1111-4111-8111-111111110303', category_id: '11111111-1111-4111-8111-111111111103', position: 3, name_en: 'Tomato Cheese', name_mr: 'टोमॅटो चीज', price_text: '129/179', size_labels: '7"|10"', photo_url: null, sold_out: false, popular: false },
    { id: '21111111-1111-4111-8111-111111110304', category_id: '11111111-1111-4111-8111-111111111103', position: 4, name_en: 'Onion Cheese', name_mr: 'ओनियन चीज', price_text: '129/179', size_labels: '7"|10"', photo_url: null, sold_out: false, popular: false },
    { id: '21111111-1111-4111-8111-111111110305', category_id: '11111111-1111-4111-8111-111111111103', position: 5, name_en: 'Paneer Special', name_mr: 'पनीर स्पेशल', price_text: '149/209', size_labels: '7"|10"', photo_url: null, sold_out: false, popular: true },
    { id: '21111111-1111-4111-8111-111111110306', category_id: '11111111-1111-4111-8111-111111111103', position: 6, name_en: 'Mexican Loaded', name_mr: 'मेक्सिकन लोडेड', price_text: '179/249', size_labels: '7"|10"', photo_url: null, sold_out: false, popular: false },

    // 04. Rolls
    { id: '21111111-1111-4111-8111-111111110401', category_id: '11111111-1111-4111-8111-111111111104', position: 1, name_en: 'Aalu Roll', name_mr: 'आलू रोल', price_text: '60', size_labels: '', photo_url: null, sold_out: false, popular: false },
    { id: '21111111-1111-4111-8111-111111110402', category_id: '11111111-1111-4111-8111-111111111104', position: 2, name_en: 'Paneer Roll', name_mr: 'पनीर रोल', price_text: '70', size_labels: '', photo_url: null, sold_out: false, popular: false },
    { id: '21111111-1111-4111-8111-111111111104', position: 3, name_en: 'Mix Veg Roll', name_mr: 'मिक्स व्हेज रोल', price_text: '60', size_labels: '', photo_url: null, sold_out: false, popular: false },
    { id: '21111111-1111-4111-8111-111111110404', category_id: '11111111-1111-4111-8111-111111111104', position: 4, name_en: 'Cheese Roll', name_mr: 'चीज रोल', price_text: '80', size_labels: '', photo_url: null, sold_out: false, popular: false },

    // 05. Cold Drinks
    { id: '21111111-1111-4111-8111-111111110501', category_id: '11111111-1111-4111-8111-111111111105', position: 1, name_en: 'Fanta', name_mr: 'फँटा', price_text: '20', size_labels: '', photo_url: null, sold_out: false, popular: false },
    { id: '21111111-1111-4111-8111-111111110502', category_id: '11111111-1111-4111-8111-111111111105', position: 2, name_en: 'Thumps Up', name_mr: 'थम्स अप', price_text: '20', size_labels: '', photo_url: null, sold_out: false, popular: false },
    { id: '21111111-1111-4111-8111-111111110503', category_id: '11111111-1111-4111-8111-111111111105', position: 3, name_en: 'Sprite', name_mr: 'स्प्राईट', price_text: '20', size_labels: '', photo_url: null, sold_out: false, popular: false },
    { id: '21111111-1111-4111-8111-111111110504', category_id: '11111111-1111-4111-8111-111111111105', position: 4, name_en: 'Sting', name_mr: 'स्टिंग', price_text: '20', size_labels: '', photo_url: null, sold_out: false, popular: false },
    { id: '21111111-1111-4111-8111-111111110505', category_id: '11111111-1111-4111-8111-111111111105', position: 5, name_en: 'Monster', name_mr: 'मॉन्स्टर', price_text: '120', size_labels: '', photo_url: null, sold_out: false, popular: false },
    { id: '21111111-1111-4111-8111-111111110506', category_id: '11111111-1111-4111-8111-111111111105', position: 6, name_en: 'Predator', name_mr: 'प्रिडेटर', price_text: '70', size_labels: '', photo_url: null, sold_out: false, popular: false },
    { id: '21111111-1111-4111-8111-111111110507', category_id: '11111111-1111-4111-8111-111111111105', position: 7, name_en: 'Jeera', name_mr: 'जिरा', price_text: '10', size_labels: '', photo_url: null, sold_out: false, popular: false },
    { id: '21111111-1111-4111-8111-111111110508', category_id: '11111111-1111-4111-8111-111111111105', position: 8, name_en: 'Orange', name_mr: 'ऑरेंज', price_text: '10', size_labels: '', photo_url: null, sold_out: false, popular: false },
    { id: '21111111-1111-4111-8111-111111110509', category_id: '11111111-1111-4111-8111-111111111105', position: 9, name_en: 'Lahori Nimbu', name_mr: 'लाहोरी निंबू', price_text: '10', size_labels: '', photo_url: null, sold_out: false, popular: false },
    { id: '21111111-1111-4111-8111-111111110510', category_id: '11111111-1111-4111-8111-111111111105', position: 10, name_en: 'Lahori Jeera', name_mr: 'लाहोरी जिरा', price_text: '10', size_labels: '', photo_url: null, sold_out: false, popular: false },
    { id: '21111111-1111-4111-8111-111111110511', category_id: '11111111-1111-4111-8111-111111111105', position: 11, name_en: 'Campa', name_mr: 'कँपा', price_text: '30', size_labels: '', photo_url: null, sold_out: false, popular: false },
    { id: '21111111-1111-4111-8111-111111110512', category_id: '11111111-1111-4111-8111-111111111105', position: 12, name_en: 'Frooti', name_mr: 'फ्रूटी', price_text: '10', size_labels: '', photo_url: null, sold_out: false, popular: false },
    { id: '21111111-1111-4111-8111-111111110513', category_id: '11111111-1111-4111-8111-111111111105', position: 13, name_en: 'Slice', name_mr: 'स्लाईस', price_text: '10', size_labels: '', photo_url: null, sold_out: false, popular: false },
    { id: '21111111-1111-4111-8111-111111110514', category_id: '11111111-1111-4111-8111-111111111105', position: 14, name_en: 'Mazza', name_mr: 'माझा', price_text: '10', size_labels: '', photo_url: null, sold_out: false, popular: false },
    { id: '21111111-1111-4111-8111-111111110515', category_id: '11111111-1111-4111-8111-111111111105', position: 15, name_en: 'Smoodh', name_mr: 'स्मूद', price_text: '10', size_labels: '', photo_url: null, sold_out: false, popular: false },
    { id: '21111111-1111-4111-8111-111111110516', category_id: '11111111-1111-4111-8111-111111111105', position: 16, name_en: 'Hell', name_mr: 'हेल', price_text: '60', size_labels: '', photo_url: null, sold_out: false, popular: false },
    { id: '21111111-1111-4111-8111-111111110517', category_id: '11111111-1111-4111-8111-111111111105', position: 17, name_en: 'Nescafe Coffee Latte', name_mr: 'नेस्कॅफे कॉफी लाटे', price_text: '80', size_labels: '', photo_url: null, sold_out: false, popular: false },

    // 06. Cold Coffee & Shakes
    { id: '21111111-1111-4111-8111-111111110601', category_id: '11111111-1111-4111-8111-111111111106', position: 1, name_en: 'Cold Coffee', name_mr: 'कोल्ड कॉफी', price_text: '50', size_labels: '', photo_url: null, sold_out: false, popular: true },
    { id: '21111111-1111-4111-8111-111111110602', category_id: '11111111-1111-4111-8111-111111111106', position: 2, name_en: 'Oreo Shake', name_mr: 'ओरिओ शेक', price_text: '70', size_labels: '', photo_url: null, sold_out: false, popular: false },
    { id: '21111111-1111-4111-8111-111111110603', category_id: '11111111-1111-4111-8111-111111111106', position: 3, name_en: 'Kitkat Shake', name_mr: 'किटकॅट शेक', price_text: '70', size_labels: '', photo_url: null, sold_out: false, popular: false },
    { id: '21111111-1111-4111-8111-111111110604', category_id: '11111111-1111-4111-8111-111111111106', position: 4, name_en: 'Chocolate Shake', name_mr: 'चॉकलेट शेक', price_text: '80', size_labels: '', photo_url: null, sold_out: false, popular: false },
  ],
};

// Fix Mix Veg Roll id typo above cleanly via deep clone helper
SEED_MENU.items[26].id = '21111111-1111-4111-8111-111111110403';

export const appState = {
  savedMenu: null,
  draftMenu: null,
  isEditing: false,
  selectedSizes: new Map(), // itemId -> 0 | 1
  adminHooks: null,
  activeCategoryId: null,
  searchQuery: '',
  suggestionsOpen: false,
  suggestionActiveIdx: -1,
  currentSuggestions: [],
  cart: new Map(), // cartKey -> { key, itemId, name_en, sizeLabel, unitPrice, qty }
  orderType: 'Dine-in',
};

const els = {
  splash: document.getElementById('splash'),
  ownerBar: document.getElementById('owner-bar'),
  miniHeader: document.getElementById('mini-header'),
  miniCafeName: document.getElementById('mini-cafe-name'),
  miniSearchBtn: document.getElementById('mini-search-btn'),
  miniCallLink: document.getElementById('mini-call-link'),
  heroSentinel: document.getElementById('hero-sentinel'),
  searchWrap: document.querySelector('.search-wrap'),
  searchInput: document.getElementById('menu-search-input'),
  searchClearBtn: document.getElementById('menu-search-clear'),
  searchSuggestions: document.getElementById('search-suggestions'),
  searchStatus: document.getElementById('search-status'),
  cafeName: document.getElementById('cafe-name'),
  taglineView: document.getElementById('cafe-tagline-view'),
  taglineInput: document.getElementById('cafe-tagline-input'),
  heroCallBtn: document.getElementById('hero-call-btn'),
  heroPhoneText: document.getElementById('hero-phone-text'),
  heroPhoneEditWrap: document.getElementById('hero-phone-edit-wrap'),
  phoneInput: document.getElementById('cafe-phone-input'),
  heroIgBtn: document.getElementById('hero-ig-btn'),
  heroIgText: document.getElementById('hero-ig-text'),
  categoryBar: document.getElementById('category-bar'),
  categoryChips: document.getElementById('category-chips'),
  offlineBanner: document.getElementById('offline-banner'),
  offlineBannerText: document.getElementById('offline-banner-text'),
  offlineRetryBtn: document.getElementById('offline-retry-btn'),
  bannerNoteView: document.getElementById('banner-note-view'),
  bannerNoteMrView: document.getElementById('banner-note-mr-view'),
  bannerNoteInput: document.getElementById('banner-note-input'),
  menuSections: document.getElementById('menu-sections'),
  addCategoryWrap: document.getElementById('add-category-wrap'),
  footerLine1: document.getElementById('footer-line-1'),
  footerLine2: document.getElementById('footer-line-2'),
  footerTextInput: document.getElementById('footer-text-input'),
  ownerLoginTrigger: document.getElementById('owner-login-trigger'),
  fabTop: document.getElementById('fab-top'),
  fabCall: document.getElementById('fab-call'),
  cartBar: document.getElementById('cart-bar'),
  cartBarCount: document.getElementById('cart-bar-count'),
  cartBarTotal: document.getElementById('cart-bar-total'),
  btnClearCart: document.getElementById('btn-clear-cart'),
  btnOpenCheckout: document.getElementById('btn-open-checkout'),
  checkoutModal: document.getElementById('checkout-modal'),
  checkoutItemsList: document.getElementById('checkout-items-list'),
  checkoutGrandTotal: document.getElementById('checkout-grand-total'),
  orderTypeDineIn: document.getElementById('order-type-dinein'),
  orderTypeTakeaway: document.getElementById('order-type-takeaway'),
  checkoutTableWrap: document.getElementById('checkout-table-wrap'),
  checkoutTableInput: document.getElementById('checkout-table-input'),
  checkoutNameInput: document.getElementById('checkout-name-input'),
  checkoutNoteInput: document.getElementById('checkout-note-input'),
  btnSendWhatsapp: document.getElementById('btn-send-whatsapp'),
  ownerSaveBar: document.getElementById('owner-save-bar'),
  toastRegion: document.getElementById('toast-region'),
  confirmModal: document.getElementById('confirm-modal'),
  confirmTitle: document.getElementById('confirm-modal-title'),
  confirmMessage: document.getElementById('confirm-modal-message'),
  confirmOkBtn: document.getElementById('confirm-ok-btn'),
  confirmCancelBtn: document.getElementById('confirm-cancel-btn'),
  lightbox: document.getElementById('lightbox'),
  lightboxPanel: document.querySelector('#lightbox .lightbox-panel'),
  lightboxClose: document.getElementById('lightbox-close'),
  lightboxPrev: document.getElementById('lightbox-prev'),
  lightboxNext: document.getElementById('lightbox-next'),
  lightboxMedia: document.getElementById('lightbox-media'),
  lightboxCat: document.getElementById('lightbox-cat'),
  lightboxTitle: document.getElementById('lightbox-title'),
  lightboxTitleMr: document.getElementById('lightbox-title-mr'),
  lightboxPrices: document.getElementById('lightbox-prices'),
  lightboxCounter: document.getElementById('lightbox-counter'),
};

const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

export function cloneMenu(menu) {
  return JSON.parse(JSON.stringify(menu));
}

function padTwo(n) {
  return String(n).padStart(2, '0');
}

function cleanTelHref(phone) {
  const digits = String(phone || '').replace(/[^\d+]/g, '');
  return `tel:${digits || '7219870156'}`;
}

export function parsePrices(priceText, sizeLabels) {
  const rawPrices = String(priceText || '0')
    .split('/')
    .map((p) => p.trim())
    .filter(Boolean);
  const rawSizes = String(sizeLabels || '')
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);

  if (rawPrices.length > 1) {
    return {
      hasVariants: true,
      prices: rawPrices,
      sizes: rawPrices.map((_, idx) => rawSizes[idx] || (idx === 0 ? '7"' : '10"')),
    };
  }
  return {
    hasVariants: false,
    prices: [rawPrices[0] || '0'],
    sizes: [],
  };
}

export function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast ${type === 'error' ? 'is-error' : type === 'success' ? 'is-success' : ''}`.trim();
  toast.textContent = message;
  els.toastRegion.appendChild(toast);

  window.setTimeout(() => {
    toast.remove();
  }, 3200);
}

export function showConfirm({
  title = 'Confirm action',
  message = 'Are you sure?',
  confirmLabel = 'Delete',
  danger = true,
}) {
  return new Promise((resolve) => {
    const prevFocus = document.activeElement;
    els.confirmTitle.textContent = title;
    els.confirmMessage.textContent = message;
    els.confirmOkBtn.textContent = confirmLabel;
    els.confirmOkBtn.className = danger ? 'btn-danger' : 'btn-primary';
    els.confirmModal.hidden = false;
    document.body.classList.add('modal-open');
    els.confirmCancelBtn.focus();

    const cleanup = (result) => {
      els.confirmModal.hidden = true;
      if (els.lightbox.hidden && document.getElementById('login-modal').hidden && document.getElementById('qr-modal').hidden) {
        document.body.classList.remove('modal-open');
      }
      els.confirmOkBtn.removeEventListener('click', onConfirm);
      cancelNodes.forEach((n) => n.removeEventListener('click', onCancel));
      document.removeEventListener('keydown', onKey);
      if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus();
      resolve(result);
    };

    const onConfirm = () => cleanup(true);
    const onCancel = () => cleanup(false);
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        cleanup(false);
      }
    };

    const cancelNodes = els.confirmModal.querySelectorAll('[data-confirm-cancel]');
    els.confirmOkBtn.addEventListener('click', onConfirm);
    cancelNodes.forEach((n) => n.addEventListener('click', onCancel));
    document.addEventListener('keydown', onKey);
  });
}

// =========================================================
// GOLD-OUTLINE PLACEHOLDER ILLUSTRATIONS (SVG via DOM)
// =========================================================
function createSvgEl(tag, attrs = {}) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) {
    node.setAttribute(k, String(v));
  }
  return node;
}

function createPlaceholderNode(categoryIcon, categoryName) {
  const wrap = document.createElement('div');
  wrap.className = 'card-placeholder';
  wrap.setAttribute('aria-hidden', 'true');

  const svg = createSvgEl('svg', { viewBox: '0 0 64 64', fill: 'none' });
  const key = `${categoryIcon || ''} ${categoryName || ''}`.toLowerCase();

  if (key.includes('pizza') || key.includes('🍕')) {
    svg.appendChild(createSvgEl('path', { d: 'M32 10 L54 50 Q32 58 10 50 Z', stroke: 'currentColor', 'stroke-width': 2.3, 'stroke-linejoin': 'round' }));
    svg.appendChild(createSvgEl('path', { d: 'M14 45 Q32 51 50 45', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round' }));
    svg.appendChild(createSvgEl('circle', { cx: 32, cy: 29, r: 3.2, stroke: 'currentColor', 'stroke-width': 2 }));
    svg.appendChild(createSvgEl('circle', { cx: 25, cy: 40, r: 2.8, stroke: 'currentColor', 'stroke-width': 2 }));
    svg.appendChild(createSvgEl('circle', { cx: 39, cy: 40, r: 2.8, stroke: 'currentColor', 'stroke-width': 2 }));
  } else if (key.includes('chai') || key.includes('coffee') || key.includes('☕')) {
    svg.appendChild(createSvgEl('path', { d: 'M16 26 H44 V38 C44 46 38 51 30 51 C22 51 16 46 16 38 Z', stroke: 'currentColor', 'stroke-width': 2.3 }));
    svg.appendChild(createSvgEl('path', { d: 'M44 29 H49 C52.5 29 55 32 55 35.5 C55 39 52.5 42 49 42 H43', stroke: 'currentColor', 'stroke-width': 2.3, 'stroke-linecap': 'round' }));
    svg.appendChild(createSvgEl('path', { d: 'M24 20 C22 16 26 13 24 9', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round' }));
    svg.appendChild(createSvgEl('path', { d: 'M32 19 C30 15 34 12 32 8', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round' }));
    svg.appendChild(createSvgEl('line', { x1: 12, y1: 54, x2: 48, y2: 54, stroke: 'currentColor', 'stroke-width': 2.2, 'stroke-linecap': 'round' }));
  } else if (key.includes('drink') || key.includes('shake') || key.includes('🥤') || key.includes('🥛')) {
    svg.appendChild(createSvgEl('path', { d: 'M21 20 H43 L40 53 H24 Z', stroke: 'currentColor', 'stroke-width': 2.3, 'stroke-linejoin': 'round' }));
    svg.appendChild(createSvgEl('path', { d: 'M18 20 H46', stroke: 'currentColor', 'stroke-width': 2.3, 'stroke-linecap': 'round' }));
    svg.appendChild(createSvgEl('path', { d: 'M34 20 L38 9 L45 9', stroke: 'currentColor', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
    svg.appendChild(createSvgEl('path', { d: 'M23 33 Q32 37 41 33', stroke: 'currentColor', 'stroke-width': 1.8 }));
  } else if (key.includes('roll') || key.includes('🌯')) {
    svg.appendChild(createSvgEl('rect', { x: 14, y: 23, width: 36, height: 18, rx: 9, transform: 'rotate(-22 32 32)', stroke: 'currentColor', 'stroke-width': 2.3 }));
    svg.appendChild(createSvgEl('path', { d: 'M24 26 L36 38 M32 22 L42 32', stroke: 'currentColor', 'stroke-width': 1.9, 'stroke-linecap': 'round' }));
  } else {
    // Cloche / Bites illustration
    svg.appendChild(createSvgEl('path', { d: 'M12 43 H52', stroke: 'currentColor', 'stroke-width': 2.4, 'stroke-linecap': 'round' }));
    svg.appendChild(createSvgEl('path', { d: 'M16 43 C16 29 23 21 32 21 C41 21 48 29 48 43', stroke: 'currentColor', 'stroke-width': 2.3 }));
    svg.appendChild(createSvgEl('circle', { cx: 32, cy: 17, r: 3, stroke: 'currentColor', 'stroke-width': 2 }));
    svg.appendChild(createSvgEl('line', { x1: 18, y1: 48, x2: 46, y2: 48, stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round' }));
  }

  wrap.appendChild(svg);
  return wrap;
}

// =========================================================
// SPLASH SCREEN
// =========================================================
function isPageReload() {
  try {
    const navEntry = window.performance?.getEntriesByType?.('navigation')?.[0];
    if (navEntry) return navEntry.type === 'reload';
    if (window.performance?.navigation) return window.performance.navigation.type === 1;
  } catch {}
  return false;
}

function initSplash() {
  const splash = els.splash;
  if (!splash) return;

  if (
    isPageReload() ||
    reducedMotionQuery.matches ||
    document.documentElement.classList.contains('skip-splash')
  ) {
    splash.classList.add('is-done');
    return;
  }

  let closed = false;
  const finishSplash = () => {
    if (closed) return;
    closed = true;
    splash.classList.add('is-leaving');
    window.setTimeout(() => {
      splash.classList.add('is-done');
    }, 460);
  };

  const timer = window.setTimeout(finishSplash, 2500);
  splash.addEventListener('click', () => {
    window.clearTimeout(timer);
    finishSplash();
  });
  splash.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
      e.preventDefault();
      window.clearTimeout(timer);
      finishSplash();
    }
  });
}

// =========================================================
// SUPABASE FETCH & CACHE
// =========================================================
function readCachedMenu() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.categories) && Array.isArray(parsed.items)) {
      return parsed;
    }
  } catch {}
  return null;
}

export function writeCachedMenu(menu) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(menu));
  } catch {}
}

export function friendlyErrorMessage(err, actionLabel = 'complete this action') {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return `No internet connection. Please turn on mobile data or Wi-Fi and try again.`;
  }

  const raw = String(err?.message || err || '');
  const lower = raw.toLowerCase();
  const status = err?.status;

  if (err?.name === 'AbortError' || lower.includes('timed out') || lower.includes('timeout')) {
    return `Internet is very slow and the request timed out. Please try again.`;
  }

  if (
    lower.includes('failed to fetch') ||
    lower.includes('networkerror') ||
    lower.includes('load failed') ||
    lower.includes('network error')
  ) {
    return `Could not connect to the server to ${actionLabel}. Please check your internet connection and try again.`;
  }

  if (status === 401) {
    return raw || 'Your owner session expired. Please log in again.';
  }

  if (status === 404) {
    return `The server feature was not found (404). Please check that your Supabase setup is complete.`;
  }

  if (status === 429) {
    return raw || 'Too many wrong attempts. Please wait a few minutes before trying again.';
  }

  if (status >= 500 || lower.includes('server configuration incomplete')) {
    if (lower.includes('server configuration incomplete')) {
      return 'Owner password is not set on the server yet. Add ADMIN_PASSWORD in Supabase Edge Function Secrets.';
    }
    return 'The server is temporarily busy. Please wait a moment and try again.';
  }

  if (lower.includes('not configured')) {
    return 'Supabase URL and key are not added in config.js yet.';
  }

  return raw || `Something went wrong while trying to ${actionLabel}. Please try again.`;
}

export async function fetchMenuFromSupabase() {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase not configured');
  }

  const base = CONFIG.SUPABASE_URL.replace(/\/+$/, '');
  const headers = {
    apikey: CONFIG.SUPABASE_ANON_KEY,
    Authorization: `Bearer ${CONFIG.SUPABASE_ANON_KEY}`,
    Accept: 'application/json',
  };

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 10000);

  try {
    const [settingsRes, categoriesRes, itemsRes] = await Promise.all([
      fetch(`${base}/rest/v1/settings?select=*&limit=1`, { headers, signal: controller.signal }),
      fetch(`${base}/rest/v1/categories?select=*&order=position.asc`, { headers, signal: controller.signal }),
      fetch(`${base}/rest/v1/items?select=*&order=position.asc`, { headers, signal: controller.signal }),
    ]);

    const failedRes = [settingsRes, categoriesRes, itemsRes].find((r) => !r.ok);
    if (failedRes) {
      const err = new Error(`Could not load menu (error ${failedRes.status})`);
      err.status = failedRes.status;
      throw err;
    }

    const [settingsRows, categories, items] = await Promise.all([
      settingsRes.json(),
      categoriesRes.json(),
      itemsRes.json(),
    ]);

    const settings = settingsRows[0] || cloneMenu(SEED_MENU.settings);
    return { settings, categories, items };
  } finally {
    window.clearTimeout(timeoutId);
  }
}

function showStatusBanner(message, { showRetry = false } = {}) {
  els.offlineBannerText.textContent = message;
  if (els.offlineRetryBtn) {
    els.offlineRetryBtn.hidden = !showRetry;
    els.offlineRetryBtn.disabled = false;
    els.offlineRetryBtn.textContent = 'Retry';
  }
  els.offlineBanner.hidden = false;
}

async function loadInitialMenu({ fromRetry = false } = {}) {
  const cached = readCachedMenu();
  if (cached && !appState.savedMenu) {
    appState.savedMenu = cloneMenu(cached);
    appState.draftMenu = cloneMenu(cached);
    renderAll();
  }

  if (!isSupabaseConfigured()) {
    if (!cached) {
      const menu = cloneMenu(SEED_MENU);
      appState.savedMenu = cloneMenu(menu);
      appState.draftMenu = cloneMenu(menu);
      renderAll();
    }
    return;
  }

  if (fromRetry && els.offlineRetryBtn) {
    els.offlineRetryBtn.disabled = true;
    els.offlineRetryBtn.textContent = 'Loading...';
  }

  const slowTimer = window.setTimeout(() => {
    if (!cached || fromRetry) {
      showStatusBanner('Internet is slow — still loading the latest menu...', { showRetry: false });
    }
  }, 2500);

  try {
    const liveMenu = await fetchMenuFromSupabase();
    window.clearTimeout(slowTimer);
    const changed = !cached || JSON.stringify(liveMenu) !== JSON.stringify(cached);
    appState.savedMenu = cloneMenu(liveMenu);
    writeCachedMenu(liveMenu);
    els.offlineBanner.hidden = true;
    if (!appState.isEditing) {
      appState.draftMenu = cloneMenu(liveMenu);
      if (changed || fromRetry) renderAll();
    }
    if (fromRetry) {
      showToast('Menu updated!', 'success');
    }
  } catch (err) {
    window.clearTimeout(slowTimer);
    const reason =
      typeof navigator !== 'undefined' && navigator.onLine === false
        ? 'You are offline'
        : err?.name === 'AbortError'
          ? 'Internet is very slow (connection timed out)'
          : 'Could not reach the menu server';

    if (cached) {
      showStatusBanner(`${reason} — showing your last saved menu.`, { showRetry: true });
    } else {
      const fallback = cloneMenu(SEED_MENU);
      appState.savedMenu = cloneMenu(fallback);
      appState.draftMenu = cloneMenu(fallback);
      showStatusBanner(`${reason} — showing the standard menu.`, { showRetry: true });
      renderAll();
    }
    if (fromRetry) {
      showToast(friendlyErrorMessage(err, 'load the menu'), 'error');
    }
  }
}

// =========================================================
// STICKY OFFSET, CATEGORY SCROLL SYNC (NO JITTER), REVEAL
// =========================================================
let stickyOffset = 72;
let manualScrollLockUntil = 0;
let chipScrollDebounceTimer = null;
let sectionObserver = null;
let revealObserver = null;
const sectionVisMap = new Map();

function updateStickyOffsets() {
  const ownerH = els.ownerBar.hidden ? 0 : els.ownerBar.offsetHeight;
  const miniVisible = !appState.isEditing && els.miniHeader.classList.contains('is-visible');
  const miniH = !appState.isEditing ? (els.miniHeader.offsetHeight || 0) : 0;
  const catH = els.categoryBar.offsetHeight || 0;

  document.documentElement.style.setProperty('--owner-bar-h', `${ownerH}px`);
  document.documentElement.style.setProperty('--mini-header-h', `${miniVisible ? miniH : 0}px`);

  stickyOffset = ownerH + miniH + catH + 10;
  document.documentElement.style.setProperty('--sticky-offset', `${stickyOffset}px`);
}

function initStickyObservers() {
  const resizeObserver = new ResizeObserver(() => updateStickyOffsets());
  resizeObserver.observe(els.ownerBar);
  resizeObserver.observe(els.miniHeader);
  resizeObserver.observe(els.categoryBar);

  if ('IntersectionObserver' in window && els.heroSentinel) {
    const heroObs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const scrolledPast = !entry.isIntersecting && entry.boundingClientRect.top < 0;
        els.miniHeader.classList.toggle('is-visible', scrolledPast);
        els.miniHeader.setAttribute('aria-hidden', String(!scrolledPast));
        if (els.fabTop) {
          els.fabTop.classList.toggle('is-visible', scrolledPast);
        }
        updateStickyOffsets();
      },
      { threshold: 0 },
    );
    heroObs.observe(els.heroSentinel);
  }
}

function ensureChipInViewDebounced(chipEl) {
  window.clearTimeout(chipScrollDebounceTimer);
  chipScrollDebounceTimer = window.setTimeout(() => {
    const rail = els.categoryChips;
    if (!rail || !chipEl) return;

    const pad = 16;
    const chipLeft = chipEl.offsetLeft;
    const chipRight = chipLeft + chipEl.offsetWidth;
    const viewLeft = rail.scrollLeft;
    const viewRight = viewLeft + rail.clientWidth;

    // Only adjust the chip rail's own scrollLeft when the chip is out of view.
    // NEVER call scrollIntoView() or window.scroll here.
    if (chipLeft < viewLeft + pad) {
      rail.scrollTo({
        left: Math.max(0, chipLeft - pad),
        behavior: reducedMotionQuery.matches ? 'auto' : 'smooth',
      });
    } else if (chipRight > viewRight - pad) {
      rail.scrollTo({
        left: Math.max(0, chipRight - rail.clientWidth + pad),
        behavior: reducedMotionQuery.matches ? 'auto' : 'smooth',
      });
    }
  }, 120);
}

function setActiveChip(categoryId, shouldAlignChip = true) {
  if (!categoryId || appState.activeCategoryId === categoryId) return;
  appState.activeCategoryId = categoryId;

  const chips = els.categoryChips.querySelectorAll('.cat-chip');
  let activeEl = null;
  chips.forEach((chip) => {
    const isMatch = chip.dataset.categoryId === categoryId;
    chip.classList.toggle('is-active', isMatch);
    chip.setAttribute('aria-selected', String(isMatch));
    if (isMatch) activeEl = chip;
  });

  if (shouldAlignChip && activeEl) {
    ensureChipInViewDebounced(activeEl);
  }
}

function setupSectionObserver() {
  if (sectionObserver) sectionObserver.disconnect();
  sectionVisMap.clear();

  const sections = els.menuSections.querySelectorAll('.menu-section');
  if (!sections.length) return;

  if (!appState.activeCategoryId) {
    setActiveChip(sections[0].dataset.categoryId, false);
  }

  if (!('IntersectionObserver' in window)) return;

  sectionObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        sectionVisMap.set(entry.target.dataset.categoryId, {
          isIntersecting: entry.isIntersecting,
          top: entry.boundingClientRect.top,
          ratio: entry.intersectionRatio,
        });
      }

      if (Date.now() < manualScrollLockUntil) return;

      // Pick the highest visible section near the top reading line
      let bestId = null;
      let bestScore = Infinity;

      for (const [id, info] of sectionVisMap.entries()) {
        if (!info.isIntersecting) continue;
        const distFromTop = Math.abs(info.top - stickyOffset);
        if (distFromTop < bestScore) {
          bestScore = distFromTop;
          bestId = id;
        }
      }

      if (bestId) {
        setActiveChip(bestId, true);
      }
    },
    {
      rootMargin: `-${Math.min(180, Math.round(stickyOffset))}px 0px -55% 0px`,
      threshold: [0, 0.15, 0.4],
    },
  );

  sections.forEach((sec) => sectionObserver.observe(sec));
}

function setupCardRevealObserver() {
  if (revealObserver) revealObserver.disconnect();
  const cards = els.menuSections.querySelectorAll('.menu-card');
  if (!cards.length) return;

  if (reducedMotionQuery.matches || !('IntersectionObserver' in window) || appState.isEditing) {
    cards.forEach((c) => {
      c.classList.remove('reveal-pending');
      c.classList.add('is-visible');
    });
    return;
  }

  cards.forEach((card, idx) => {
    card.style.setProperty('--stagger', `${(idx % 4) * 45}ms`);
    card.classList.add('reveal-pending');
  });

  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.remove('reveal-pending');
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -24px 0px' },
  );

  cards.forEach((c) => revealObserver.observe(c));
}

// =========================================================
// RENDERING (PURE DOM + textContent)
// =========================================================
function getCurrentMenu() {
  return (appState.isEditing ? appState.draftMenu : appState.savedMenu) || SEED_MENU;
}

function renderHeaderBannerFooter(settings) {
  const name = settings.name || 'Shree Foodies Cafe';
  const tagline = settings.tagline || 'Good Food · Good Mood';
  const phone = settings.phone || '7219870156';
  const igHandle = String(settings.instagram || 'shree.foodies').replace(/^@/, '');
  const telHref = cleanTelHref(phone);

  els.cafeName.textContent = name;
  els.miniCafeName.textContent = name;
  els.taglineView.textContent = tagline;
  els.heroPhoneText.textContent = phone;
  els.heroCallBtn.href = telHref;
  els.miniCallLink.href = telHref;
  els.fabCall.href = telHref;
  els.fabCall.setAttribute('aria-label', `Call to order ${phone}`);
  els.heroIgText.textContent = `@${igHandle}`;
  els.heroIgBtn.href = `https://www.instagram.com/${encodeURIComponent(igHandle)}/`;

  // Banner note (supports optional English | Marathi split)
  const bannerParts = String(settings.banner_note || '')
    .split('|')
    .map((p) => p.trim());
  els.bannerNoteView.textContent = bannerParts[0] || '';
  if (bannerParts[1]) {
    els.bannerNoteMrView.textContent = bannerParts[1];
    els.bannerNoteMrView.hidden = false;
  } else {
    els.bannerNoteMrView.textContent = '';
    els.bannerNoteMrView.hidden = true;
  }

  // Footer text (supports optional Line 1 | Line 2 split)
  const footerParts = String(settings.footer_text || '')
    .split('|')
    .map((p) => p.trim());
  els.footerLine1.textContent = footerParts[0] || 'Tasty Bites… Happy Vibes!';
  els.footerLine2.textContent = footerParts[1] || 'Thank You! Visit Again';

  // Toggle inline inputs when editing
  const editing = appState.isEditing;
  els.taglineView.hidden = editing;
  els.taglineInput.hidden = !editing;
  els.heroCallBtn.hidden = editing;
  els.heroPhoneEditWrap.hidden = !editing;
  els.bannerNoteView.hidden = editing;
  els.bannerNoteMrView.hidden = editing || !bannerParts[1];
  els.bannerNoteInput.hidden = !editing;
  els.footerLine1.hidden = editing;
  els.footerLine2.hidden = editing;
  els.footerTextInput.hidden = !editing;

  if (editing) {
    els.taglineInput.value = settings.tagline || '';
    els.phoneInput.value = settings.phone || '';
    els.bannerNoteInput.value = settings.banner_note || '';
    els.footerTextInput.value = settings.footer_text || '';
  }
}

function syncSeoMetadata(menu) {
  if (!menu) return;
  const settings = menu.settings || SEED_MENU.settings;
  const name = settings.name || 'Shree Foodies Cafe';
  const tagline = settings.tagline || 'Good Food · Good Mood';
  const phone = settings.phone || '7219870156';
  const igHandle = String(settings.instagram || 'shree.foodies').replace(/^@/, '');

  document.title = `${name} — Digital Menu | Jalgaon - Muktainagar`;

  const descMeta = document.querySelector('meta[name="description"]');
  if (descMeta) {
    descMeta.setAttribute(
      'content',
      `${name}, Jalgaon - Muktainagar — ${tagline}. Pure Vegetarian Chai, Snacks, Maggi, Momos, Pizzas, Rolls, Cold Drinks & Shakes.`,
    );
  }

  if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;
  }

  const schemaEl = document.getElementById('cafe-schema-jsonld');
  if (schemaEl) {
    const categories = [...(menu.categories || [])].sort(
      (a, b) => (a.position || 0) - (b.position || 0),
    );
    const items = menu.items || [];
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'CafeOrCoffeeShop',
      name,
      description: `Pure Vegetarian Cafe in Muktainagar, Jalgaon — ${tagline}.`,
      image: new URL('assets/logo.png', window.location.href).href,
      telephone: `+91-${String(phone).replace(/\D/g, '') || '7219870156'}`,
      priceRange: '₹',
      currenciesAccepted: 'INR',
      servesCuisine: ['Cafe', 'Indian', 'Snacks', 'Fast Food', 'Beverages'],
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Muktainagar',
        addressRegion: 'Jalgaon, Maharashtra',
        addressCountry: 'IN',
      },
      sameAs: [`https://www.instagram.com/${encodeURIComponent(igHandle)}/`],
      hasMenu: {
        '@type': 'Menu',
        name: `${name} Pure Veg Menu`,
        hasMenuSection: categories.map((cat) => ({
          '@type': 'MenuSection',
          name: cat.name_en,
          hasMenuItem: items
            .filter((i) => i.category_id === cat.id && !i.sold_out)
            .sort((a, b) => (a.position || 0) - (b.position || 0))
            .map((item) => {
              const firstPrice = String(item.price_text || '0').split('/')[0].trim();
              return {
                '@type': 'MenuItem',
                name: item.name_en,
                offers: {
                  '@type': 'Offer',
                  price: firstPrice,
                  priceCurrency: 'INR',
                },
              };
            }),
        })),
      },
    };
    schemaEl.textContent = JSON.stringify(schema);
  }
}

function renderCategoryChips(categories) {
  els.categoryChips.replaceChildren();
  categories.forEach((cat, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cat-chip';
    btn.setAttribute('role', 'tab');
    btn.dataset.categoryId = cat.id;

    const isSelected = appState.activeCategoryId ? appState.activeCategoryId === cat.id : idx === 0;
    btn.classList.toggle('is-active', isSelected);
    btn.setAttribute('aria-selected', String(isSelected));

    const iconSpan = document.createElement('span');
    iconSpan.className = 'cat-chip-icon';
    iconSpan.setAttribute('aria-hidden', 'true');
    iconSpan.textContent = cat.icon || '🍽️';

    const labelSpan = document.createElement('span');
    labelSpan.textContent = cat.name_en || 'Category';

    btn.append(iconSpan, labelSpan);
    btn.addEventListener('click', () => {
      const target = document.getElementById(`cat-${cat.id}`);
      if (!target) return;
      manualScrollLockUntil = Date.now() + 800;
      setActiveChip(cat.id, true);
      const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - stickyOffset);
      window.scrollTo({
        top,
        behavior: reducedMotionQuery.matches ? 'auto' : 'smooth',
      });
    });

    els.categoryChips.appendChild(btn);
  });
}

function createMenuCard(item, indexInCat, category) {
  const card = document.createElement('article');
  card.className = `menu-card ${item.sold_out ? 'is-sold-out' : ''}`.trim();
  card.dataset.itemId = item.id;

  // Media wrapper
  const mediaWrap = document.createElement('div');
  mediaWrap.className = 'card-media-wrap';

  const mediaBtn = document.createElement('button');
  mediaBtn.type = 'button';
  mediaBtn.className = 'card-media-btn';
  mediaBtn.setAttribute('aria-label', `View ${item.name_en} details`);

  if (item.photo_url) {
    const img = document.createElement('img');
    img.className = 'card-photo';
    img.src = item.photo_url;
    img.alt = `${item.name_en}${item.name_mr ? ` (${item.name_mr})` : ''}`;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.addEventListener('error', () => {
      img.replaceWith(createPlaceholderNode(category.icon, category.name_en));
    });
    mediaBtn.appendChild(img);
  } else {
    mediaBtn.appendChild(createPlaceholderNode(category.icon, category.name_en));
  }

  const indexBadge = document.createElement('span');
  indexBadge.className = 'card-index';
  indexBadge.textContent = padTwo(indexInCat + 1);
  mediaBtn.appendChild(indexBadge);

  if (item.popular) {
    const popBadge = document.createElement('span');
    popBadge.className = 'card-popular-badge';
    popBadge.textContent = '⭐ Popular';
    mediaBtn.appendChild(popBadge);
  }

  if (item.sold_out) {
    const soldRibbon = document.createElement('span');
    soldRibbon.className = 'sold-out-ribbon';
    soldRibbon.textContent = 'Sold out';
    mediaBtn.appendChild(soldRibbon);
  }

  mediaBtn.addEventListener('click', () => {
    openLightbox(category.id, item.id, mediaBtn);
  });

  mediaWrap.appendChild(mediaBtn);

  // Admin overlay controls inside mediaWrap if editing
  if (appState.isEditing && appState.adminHooks?.attachCardMediaControls) {
    appState.adminHooks.attachCardMediaControls(mediaWrap, item, category);
  }

  card.appendChild(mediaWrap);

  // Card body
  const body = document.createElement('div');
  body.className = 'card-body';

  if (appState.isEditing && appState.adminHooks?.renderItemEditBody) {
    appState.adminHooks.renderItemEditBody(body, item, category);
  } else {
    const names = document.createElement('div');
    names.className = 'card-names';

    const nameEn = document.createElement('h3');
    nameEn.className = 'card-name-en';
    nameEn.textContent = item.name_en;
    names.appendChild(nameEn);

    if (item.name_mr) {
      const nameMr = document.createElement('p');
      nameMr.className = 'card-name-mr';
      nameMr.lang = 'mr';
      nameMr.textContent = item.name_mr;
      names.appendChild(nameMr);
    }

    body.appendChild(names);

    const footerRow = document.createElement('div');
    footerRow.className = 'card-footer-row';

    const parsed = parsePrices(item.price_text, item.size_labels);
    const activeIdx = appState.selectedSizes.get(item.id) || 0;
    const safeIdx = activeIdx < parsed.prices.length ? activeIdx : 0;

    const priceChip = document.createElement('span');
    priceChip.className = 'price-chip';
    priceChip.textContent = `₹${parsed.prices[safeIdx]}`;

    const priceActionRow = document.createElement('div');
    priceActionRow.className = 'card-price-action-row';

    const cartSlot = document.createElement('div');
    cartSlot.className = 'card-cart-slot';

    const renderCardCartSlot = (sizeIdx) => {
      cartSlot.replaceChildren();
      if (item.sold_out) return;

      const sizeLabel = parsed.hasVariants ? parsed.sizes[sizeIdx] : '';
      const unitPrice = Number(String(parsed.prices[sizeIdx] || '0').replace(/[^\d.]/g, '')) || 0;
      const key = getCartKey(item.id, sizeLabel);
      const entry = appState.cart.get(key);
      const qty = entry ? entry.qty : 0;

      if (qty <= 0) {
        const addBtn = document.createElement('button');
        addBtn.type = 'button';
        addBtn.className = 'btn-card-add';
        addBtn.textContent = '＋ Add';
        addBtn.setAttribute('aria-label', `Add ${item.name_en}${sizeLabel ? ` ${sizeLabel}` : ''} to order`);
        addBtn.addEventListener('click', () => {
          changeCartQty({ key, itemId: item.id, name_en: item.name_en, sizeLabel, unitPrice }, 1);
          renderCardCartSlot(sizeIdx);
        });
        cartSlot.appendChild(addBtn);
      } else {
        const stepper = document.createElement('div');
        stepper.className = 'qty-stepper';

        const minusBtn = document.createElement('button');
        minusBtn.type = 'button';
        minusBtn.className = 'qty-btn';
        minusBtn.textContent = '−';
        minusBtn.setAttribute('aria-label', `Decrease ${item.name_en} quantity`);
        minusBtn.addEventListener('click', () => {
          changeCartQty({ key, itemId: item.id, name_en: item.name_en, sizeLabel, unitPrice }, -1);
          renderCardCartSlot(sizeIdx);
        });

        const valSpan = document.createElement('span');
        valSpan.className = 'qty-val';
        valSpan.textContent = String(qty);

        const plusBtn = document.createElement('button');
        plusBtn.type = 'button';
        plusBtn.className = 'qty-btn';
        plusBtn.textContent = '＋';
        plusBtn.setAttribute('aria-label', `Increase ${item.name_en} quantity`);
        plusBtn.addEventListener('click', () => {
          changeCartQty({ key, itemId: item.id, name_en: item.name_en, sizeLabel, unitPrice }, 1);
          renderCardCartSlot(sizeIdx);
        });

        stepper.append(minusBtn, valSpan, plusBtn);
        cartSlot.appendChild(stepper);
      }
    };

    if (parsed.hasVariants) {
      const toggle = document.createElement('div');
      toggle.className = 'size-toggle';
      toggle.setAttribute('role', 'group');
      toggle.setAttribute('aria-label', `${item.name_en} size`);

      parsed.sizes.forEach((sz, idx) => {
        const szBtn = document.createElement('button');
        szBtn.type = 'button';
        szBtn.className = `size-btn ${idx === safeIdx ? 'is-active' : ''}`.trim();
        szBtn.textContent = sz;
        szBtn.setAttribute('aria-pressed', String(idx === safeIdx));
        szBtn.addEventListener('click', () => {
          appState.selectedSizes.set(item.id, idx);
          priceChip.textContent = `₹${parsed.prices[idx]}`;
          toggle.querySelectorAll('.size-btn').forEach((b, bIdx) => {
            const active = bIdx === idx;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-pressed', String(active));
          });
          renderCardCartSlot(idx);
        });
        toggle.appendChild(szBtn);
      });

      footerRow.appendChild(toggle);
    }

    renderCardCartSlot(safeIdx);
    priceActionRow.append(priceChip, cartSlot);
    footerRow.appendChild(priceActionRow);
    body.appendChild(footerRow);
  }

  card.appendChild(body);
  return card;
}

// =========================================================
// FUZZY SEARCH & SUGGESTION LIST (UP TO 5)
// =========================================================
function normalizeSearchText(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/['"`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function boundedEditDistance(a, b, maxDist) {
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > maxDist) return maxDist + 1;
  if (a === b) return 0;

  let prev = new Array(lb + 1);
  let curr = new Array(lb + 1);
  for (let j = 0; j <= lb; j++) prev[j] = j;

  for (let i = 1; i <= la; i++) {
    curr[0] = i;
    let rowMin = curr[0];
    const ca = a.charCodeAt(i - 1);
    for (let j = 1; j <= lb; j++) {
      const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
      let val = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      curr[j] = val;
      if (val < rowMin) rowMin = val;
    }
    if (rowMin > maxDist) return maxDist + 1;
    const tmp = prev;
    prev = curr;
    curr = tmp;
  }
  return prev[lb];
}

function fuzzySubsequenceSpan(needle, haystack) {
  let ni = 0;
  let firstIdx = -1;
  for (let hi = 0; hi < haystack.length && ni < needle.length; hi++) {
    if (haystack[hi] === needle[ni]) {
      if (firstIdx === -1) firstIdx = hi;
      ni++;
      if (ni === needle.length) {
        return hi - firstIdx + 1;
      }
    }
  }
  return -1;
}

function fuzzyWordScore(qWord, tWord) {
  if (!qWord || !tWord) return 0;
  if (tWord === qWord) return 120;
  if (tWord.startsWith(qWord)) return 98 + Math.min(14, qWord.length * 2);
  if (tWord.includes(qWord)) return 76;

  if (qWord.length >= 2) {
    const span = fuzzySubsequenceSpan(qWord, tWord);
    if (span > 0 && span <= Math.max(qWord.length + 3, Math.ceil(qWord.length * 2.2))) {
      return Math.max(36, 62 - (span - qWord.length) * 4);
    }
  }

  const maxDist = qWord.length >= 6 ? 2 : qWord.length >= 3 ? 1 : 0;
  if (maxDist > 0) {
    const dist = boundedEditDistance(qWord, tWord, maxDist);
    if (dist <= maxDist) {
      return 66 - dist * 18;
    }
    // Also check edit distance against prefix slice of longer words (e.g. "piza" vs "pizzas")
    if (tWord.length > qWord.length) {
      const prefDist = boundedEditDistance(qWord, tWord.slice(0, qWord.length), maxDist);
      if (prefDist <= maxDist) {
        return 60 - prefDist * 18;
      }
    }
  }
  return 0;
}

function scoreMenuItem(rawQuery, item, category) {
  const q = normalizeSearchText(rawQuery);
  if (!q) return 0;

  const en = normalizeSearchText(item.name_en);
  const mr = normalizeSearchText(item.name_mr);
  const catText = normalizeSearchText(`${category?.name_en || ''} ${category?.name_mr || ''}`);
  const price = normalizeSearchText(item.price_text);

  if (en === q) return 220;
  if (en.startsWith(q)) return 185;
  if (en.includes(q)) return 155;
  if (mr && mr.includes(q)) return 145;
  if (price && price === q) return 120;

  const qWords = q.split(' ').filter(Boolean);
  const itemWords = `${en} ${mr}`.split(' ').filter(Boolean);
  const catWords = catText.split(' ').filter(Boolean);

  let total = 0;
  for (const qw of qWords) {
    let bestWord = 0;
    for (const tw of itemWords) {
      const s = fuzzyWordScore(qw, tw);
      if (s > bestWord) bestWord = s;
    }
    if (bestWord === 0) {
      for (const cw of catWords) {
        const s = Math.round(fuzzyWordScore(qw, cw) * 0.65);
        if (s > bestWord) bestWord = s;
      }
    }
    if (bestWord === 0) return 0;
    total += bestWord;
  }

  // Subsequence across joined English name (handles "colcofe" -> "cold coffee")
  const joinedEn = en.replace(/\s+/g, '');
  const joinedQ = q.replace(/\s+/g, '');
  if (total === 0 && joinedQ.length >= 3) {
    const span = fuzzySubsequenceSpan(joinedQ, joinedEn);
    if (span > 0 && span <= joinedQ.length * 2.2) {
      total = 48;
    }
  }

  return total > 0 ? total + (item.popular ? 4 : 0) : 0;
}

function closeSearchSuggestions() {
  appState.suggestionsOpen = false;
  appState.suggestionActiveIdx = -1;
  if (els.searchSuggestions) els.searchSuggestions.hidden = true;
  if (els.searchInput) els.searchInput.setAttribute('aria-expanded', 'false');
}

function selectSearchSuggestion(entry) {
  if (!entry) return;
  const { item } = entry;
  appState.searchQuery = item.name_en;
  if (els.searchInput) {
    els.searchInput.value = item.name_en;
  }
  closeSearchSuggestions();
  appState.activeCategoryId = item.category_id;
  renderAll();

  requestAnimationFrame(() => {
    const card = els.menuSections.querySelector(`.menu-card[data-item-id="${item.id}"]`);
    if (card) {
      const top = Math.max(0, card.getBoundingClientRect().top + window.scrollY - stickyOffset - 16);
      window.scrollTo({
        top,
        behavior: reducedMotionQuery.matches ? 'auto' : 'smooth',
      });
      card.classList.add('is-search-target');
      window.setTimeout(() => card.classList.remove('is-search-target'), 1800);
    }
  });
}

function updateSuggestionHighlight() {
  if (!els.searchSuggestions) return;
  const btns = els.searchSuggestions.querySelectorAll('.search-suggestion-btn');
  btns.forEach((btn, idx) => {
    const active = idx === appState.suggestionActiveIdx;
    btn.classList.toggle('is-highlighted', active);
    btn.setAttribute('aria-selected', String(active));
  });
}

function renderSearchSuggestions(rankedMatches, query) {
  if (!els.searchSuggestions || !els.searchInput) return;

  const topFive = rankedMatches.slice(0, 5);
  appState.currentSuggestions = topFive;

  if (!query || appState.isEditing || !appState.suggestionsOpen || topFive.length === 0) {
    els.searchSuggestions.hidden = true;
    els.searchInput.setAttribute('aria-expanded', 'false');
    appState.suggestionActiveIdx = -1;
    return;
  }

  els.searchSuggestions.replaceChildren();
  topFive.forEach((entry, idx) => {
    const { item, category } = entry;
    const li = document.createElement('li');
    li.setAttribute('role', 'presentation');

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `search-suggestion-btn ${idx === appState.suggestionActiveIdx ? 'is-highlighted' : ''}`.trim();
    btn.setAttribute('role', 'option');
    btn.setAttribute('aria-selected', String(idx === appState.suggestionActiveIdx));

    const thumb = document.createElement('span');
    thumb.className = 'suggestion-thumb';
    if (item.photo_url) {
      const img = document.createElement('img');
      img.src = item.photo_url;
      img.alt = '';
      img.loading = 'lazy';
      thumb.appendChild(img);
    } else {
      thumb.textContent = category?.icon || '🍽️';
    }

    const textWrap = document.createElement('span');
    textWrap.className = 'suggestion-text';

    const nameSpan = document.createElement('span');
    nameSpan.className = 'suggestion-name';
    nameSpan.textContent = item.name_en;

    const subSpan = document.createElement('span');
    subSpan.className = 'suggestion-sub';
    const subParts = [];
    if (item.name_mr) subParts.push(item.name_mr);
    if (category?.name_en) subParts.push(category.name_en);
    subSpan.textContent = subParts.join(' · ');

    textWrap.append(nameSpan, subSpan);

    const meta = document.createElement('span');
    meta.className = 'suggestion-meta';

    if (item.sold_out) {
      const sold = document.createElement('span');
      sold.className = 'suggestion-sold';
      sold.textContent = 'Sold out';
      meta.appendChild(sold);
    }

    const price = document.createElement('span');
    price.className = 'suggestion-price';
    price.textContent = `₹${item.price_text}`;
    meta.appendChild(price);

    btn.append(thumb, textWrap, meta);
    btn.addEventListener('mousedown', (e) => {
      // Prevent input blur before selection fires
      e.preventDefault();
    });
    btn.addEventListener('click', () => {
      selectSearchSuggestion(entry);
    });

    li.appendChild(btn);
    els.searchSuggestions.appendChild(li);
  });

  els.searchSuggestions.hidden = false;
  els.searchInput.setAttribute('aria-expanded', 'true');
}

export function renderAll() {
  const menu = getCurrentMenu();
  const categories = [...(menu.categories || [])].sort((a, b) => (a.position || 0) - (b.position || 0));
  const items = [...(menu.items || [])].sort((a, b) => (a.position || 0) - (b.position || 0));
  const query = normalizeSearchText(appState.searchQuery);

  renderHeaderBannerFooter(menu.settings || SEED_MENU.settings);
  if (!appState.isEditing) {
    syncSeoMetadata(menu);
  }

  const visibleCategories = [];
  const itemsByCategory = new Map();
  const rankedMatches = [];
  let matchedCount = 0;

  categories.forEach((cat) => {
    const scoredCatItems = [];
    items.forEach((item) => {
      if (item.category_id !== cat.id) return;
      if (!query) {
        scoredCatItems.push(item);
        return;
      }
      const score = scoreMenuItem(query, item, cat);
      if (score > 0) {
        scoredCatItems.push({ item, score });
        rankedMatches.push({ item, category: cat, score });
      }
    });

    if (query) {
      scoredCatItems.sort((a, b) => b.score - a.score);
    }

    const finalCatItems = query ? scoredCatItems.map((x) => x.item) : scoredCatItems;
    if (!query || finalCatItems.length > 0 || appState.isEditing) {
      visibleCategories.push(cat);
      itemsByCategory.set(cat.id, finalCatItems);
      matchedCount += finalCatItems.length;
    }
  });

  rankedMatches.sort((a, b) => b.score - a.score);
  renderSearchSuggestions(rankedMatches, query);

  if (els.searchClearBtn && els.searchStatus) {
    els.searchClearBtn.hidden = !query;
    if (query) {
      els.searchStatus.hidden = false;
      els.searchStatus.textContent =
        matchedCount === 1
          ? 'Showing 1 matching item'
          : `Showing ${matchedCount} matching items`;
    } else {
      els.searchStatus.hidden = true;
      els.searchStatus.textContent = '';
    }
  }

  renderCategoryChips(visibleCategories);

  els.menuSections.replaceChildren();

  if (query && matchedCount === 0 && !appState.isEditing) {
    const empty = document.createElement('div');
    empty.className = 'search-empty-card';
    const msg = document.createElement('p');
    msg.textContent = `No items found matching "${appState.searchQuery.trim()}".`;
    const clr = document.createElement('button');
    clr.type = 'button';
    clr.className = 'btn-secondary';
    clr.textContent = 'Clear search';
    clr.addEventListener('click', () => {
      appState.searchQuery = '';
      if (els.searchInput) els.searchInput.value = '';
      renderAll();
    });
    empty.append(msg, clr);
    els.menuSections.appendChild(empty);
  }

  visibleCategories.forEach((cat, catIdx) => {
    const section = document.createElement('section');
    section.className = 'menu-section';
    section.id = `cat-${cat.id}`;
    section.dataset.categoryId = cat.id;

    // Section Header
    if (appState.isEditing && appState.adminHooks?.renderCategoryEditHeader) {
      appState.adminHooks.renderCategoryEditHeader(section, cat, catIdx, visibleCategories.length);
    } else {
      const head = document.createElement('div');
      head.className = 'section-header';

      const titleGroup = document.createElement('div');
      titleGroup.className = 'section-title-group';

      const numBadge = document.createElement('span');
      numBadge.className = 'section-num';
      numBadge.textContent = padTwo(catIdx + 1);

      const iconEl = document.createElement('span');
      iconEl.className = 'section-icon';
      iconEl.setAttribute('aria-hidden', 'true');
      iconEl.textContent = cat.icon || '🍽️';

      const namesWrap = document.createElement('div');
      namesWrap.className = 'section-names';

      const titleEn = document.createElement('h2');
      titleEn.className = 'section-title-en';
      titleEn.textContent = cat.name_en;
      namesWrap.appendChild(titleEn);

      if (cat.name_mr) {
        const titleMr = document.createElement('p');
        titleMr.className = 'section-title-mr';
        titleMr.lang = 'mr';
        titleMr.textContent = cat.name_mr;
        namesWrap.appendChild(titleMr);
      }

      titleGroup.append(numBadge, iconEl, namesWrap);
      head.appendChild(titleGroup);

      if (cat.note) {
        const noteEl = document.createElement('span');
        noteEl.className = 'section-note';
        noteEl.textContent = cat.note;
        head.appendChild(noteEl);
      }

      section.appendChild(head);
    }

    // Items Grid
    const catItems = itemsByCategory.get(cat.id) || [];
    const grid = document.createElement('div');
    grid.className = 'menu-grid';

    catItems.forEach((item, itemIdx) => {
      grid.appendChild(createMenuCard(item, itemIdx, cat));
    });

    section.appendChild(grid);

    if (appState.isEditing && appState.adminHooks?.renderCategoryFooter) {
      appState.adminHooks.renderCategoryFooter(section, cat);
    }

    els.menuSections.appendChild(section);
  });

  els.addCategoryWrap.hidden = !appState.isEditing;
  updateStickyOffsets();
  setupSectionObserver();
  setupCardRevealObserver();
}

// =========================================================
// PHOTO LIGHTBOX (OPEN/CLOSE, SWIPE, FOCUS TRAP, BODY LOCK)
// =========================================================
const lightboxState = {
  isOpen: false,
  categoryId: null,
  items: [],
  index: 0,
  returnFocusEl: null,
  touchStartX: 0,
  touchStartY: 0,
};

function renderLightboxItem() {
  const menu = getCurrentMenu();
  const category = (menu.categories || []).find((c) => c.id === lightboxState.categoryId);
  const item = lightboxState.items[lightboxState.index];
  if (!item) return;

  els.lightboxMedia.replaceChildren();
  if (item.photo_url) {
    const img = document.createElement('img');
    img.src = item.photo_url;
    img.alt = `${item.name_en}${item.name_mr ? ` (${item.name_mr})` : ''}`;
    img.decoding = 'async';
    img.addEventListener('error', () => {
      img.replaceWith(createPlaceholderNode(category?.icon, category?.name_en));
    });
    els.lightboxMedia.appendChild(img);
  } else {
    els.lightboxMedia.appendChild(createPlaceholderNode(category?.icon, category?.name_en));
  }

  els.lightboxCat.textContent = category ? `${category.icon || ''} ${category.name_en}`.trim() : '';
  els.lightboxTitle.textContent = item.name_en;
  els.lightboxTitleMr.textContent = item.name_mr || '';

  els.lightboxPrices.replaceChildren();
  const parsed = parsePrices(item.price_text, item.size_labels);
  if (parsed.hasVariants) {
    parsed.prices.forEach((price, idx) => {
      const pill = document.createElement('span');
      pill.className = 'lightbox-price-pill';
      pill.textContent = `${parsed.sizes[idx]} · ₹${price}`;
      els.lightboxPrices.appendChild(pill);
    });
  } else {
    const pill = document.createElement('span');
    pill.className = 'lightbox-price-pill';
    pill.textContent = `₹${parsed.prices[0]}`;
    els.lightboxPrices.appendChild(pill);
  }

  const total = lightboxState.items.length;
  els.lightboxPrev.hidden = total <= 1;
  els.lightboxNext.hidden = total <= 1;
  els.lightboxCounter.textContent =
    total > 1 ? `${lightboxState.index + 1} of ${total} · Swipe left or right` : '1 of 1';
}

function stepLightbox(delta) {
  const total = lightboxState.items.length;
  if (total <= 1) return;
  lightboxState.index = (lightboxState.index + delta + total) % total;
  renderLightboxItem();
}

function openLightbox(categoryId, itemId, triggerEl) {
  const menu = getCurrentMenu();
  const catItems = (menu.items || [])
    .filter((i) => i.category_id === categoryId)
    .sort((a, b) => (a.position || 0) - (b.position || 0));
  if (!catItems.length) return;

  const startIdx = Math.max(0, catItems.findIndex((i) => i.id === itemId));
  lightboxState.isOpen = true;
  lightboxState.categoryId = categoryId;
  lightboxState.items = catItems;
  lightboxState.index = startIdx;
  lightboxState.returnFocusEl = triggerEl || document.activeElement;

  renderLightboxItem();
  els.lightbox.hidden = false;
  document.body.classList.add('modal-open');

  requestAnimationFrame(() => {
    els.lightbox.classList.add('is-open');
    els.lightboxClose.focus();
  });
}

function closeLightbox() {
  if (!lightboxState.isOpen) return;
  lightboxState.isOpen = false;
  els.lightbox.classList.remove('is-open');
  document.body.classList.remove('modal-open');

  const finalize = () => {
    if (!lightboxState.isOpen) {
      els.lightbox.hidden = true;
    }
  };

  if (reducedMotionQuery.matches) {
    finalize();
  } else {
    window.setTimeout(finalize, 220);
  }

  if (lightboxState.returnFocusEl && typeof lightboxState.returnFocusEl.focus === 'function') {
    lightboxState.returnFocusEl.focus();
  }
}

function initLightboxEvents() {
  els.lightboxClose.addEventListener('click', closeLightbox);
  els.lightboxPrev.addEventListener('click', () => stepLightbox(-1));
  els.lightboxNext.addEventListener('click', () => stepLightbox(1));

  els.lightbox.querySelectorAll('[data-close-lightbox]').forEach((el) => {
    el.addEventListener('click', closeLightbox);
  });

  // Swipe gestures on lightbox media
  els.lightboxMedia.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length !== 1) return;
      lightboxState.touchStartX = e.touches[0].clientX;
      lightboxState.touchStartY = e.touches[0].clientY;
    },
    { passive: true },
  );

  els.lightboxMedia.addEventListener(
    'touchend',
    (e) => {
      if (!lightboxState.isOpen || e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - lightboxState.touchStartX;
      const dy = e.changedTouches[0].clientY - lightboxState.touchStartY;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        stepLightbox(dx < 0 ? 1 : -1);
      }
    },
    { passive: true },
  );

  // Keyboard navigation + focus trap inside lightbox
  document.addEventListener('keydown', (e) => {
    if (!lightboxState.isOpen) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      closeLightbox();
      return;
    }
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepLightbox(-1);
      return;
    }
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepLightbox(1);
      return;
    }
    if (e.key === 'Tab') {
      const focusable = Array.from(
        els.lightboxPanel.querySelectorAll('button:not([hidden]):not(:disabled)'),
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
}

// =========================================================
// OWNER MODULE LAZY-LOAD INTEGRATION
// =========================================================
let adminModulePromise = null;

async function getAdminModule() {
  if (!adminModulePromise) {
    adminModulePromise = import('./admin.js').then((mod) => {
      mod.initAdmin({
        appState,
        els,
        cloneMenu,
        renderAll,
        showToast,
        showConfirm,
        writeCachedMenu,
        updateStickyOffsets,
        friendlyErrorMessage,
        seedMenu: SEED_MENU,
      });
      return mod;
    });
  }
  return adminModulePromise;
}

function initOwnerTrigger() {
  els.ownerLoginTrigger.addEventListener('click', async () => {
    try {
      const adminMod = await getAdminModule();
      adminMod.handleOwnerTrigger();
    } catch (err) {
      showToast(friendlyErrorMessage(err, 'open owner tools'), 'error');
    }
  });

  // Auto-restore edit session if valid token already exists in sessionStorage
  try {
    if (sessionStorage.getItem(ADMIN_TOKEN_KEY)) {
      getAdminModule().then((mod) => mod.restoreSessionIfValid());
    }
  } catch {}
}

function initConnectivityAndErrorSafety() {
  if (els.offlineRetryBtn) {
    els.offlineRetryBtn.addEventListener('click', () => {
      loadInitialMenu({ fromRetry: true });
    });
  }

  window.addEventListener('offline', () => {
    showStatusBanner('No internet connection — showing your saved menu.', { showRetry: true });
  });

  window.addEventListener('online', () => {
    if (isSupabaseConfigured()) {
      showToast('Back online — checking for menu updates...');
      loadInitialMenu({ fromRetry: true });
    } else {
      els.offlineBanner.hidden = true;
    }
  });

  let lastRuntimeErrAt = 0;
  const notifyUnexpected = () => {
    const now = Date.now();
    if (now - lastRuntimeErrAt < 6000) return;
    lastRuntimeErrAt = now;
    showToast('Something went wrong on this page. Please refresh if needed.', 'error');
  };

  window.addEventListener('error', (e) => {
    // Ignore third-party script load errors already handled locally (e.g. CDN QR)
    if (e?.target && e.target.tagName === 'SCRIPT') return;
    notifyUnexpected();
  });

  window.addEventListener('unhandledrejection', (e) => {
    // Ignore intentional cancellation or handled network rejections
    if (e?.reason?.name === 'AbortError') return;
    notifyUnexpected();
  });
}

function initSearchAndTopControls() {
  if (els.searchInput) {
    els.searchInput.addEventListener('focus', () => {
      if (normalizeSearchText(els.searchInput.value) && !appState.isEditing) {
        appState.suggestionsOpen = true;
        renderAll();
      }
    });

    els.searchInput.addEventListener('input', () => {
      appState.searchQuery = els.searchInput.value;
      appState.suggestionsOpen = Boolean(normalizeSearchText(els.searchInput.value));
      appState.suggestionActiveIdx = -1;
      appState.activeCategoryId = null;
      renderAll();
    });

    els.searchInput.addEventListener('keydown', (e) => {
      const total = appState.currentSuggestions.length;
      if (!appState.suggestionsOpen || total === 0) {
        if (e.key === 'Escape' && els.searchInput.value) {
          appState.searchQuery = '';
          els.searchInput.value = '';
          closeSearchSuggestions();
          renderAll();
        }
        return;
      }

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        appState.suggestionActiveIdx = (appState.suggestionActiveIdx + 1) % total;
        updateSuggestionHighlight();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        appState.suggestionActiveIdx =
          appState.suggestionActiveIdx <= 0 ? total - 1 : appState.suggestionActiveIdx - 1;
        updateSuggestionHighlight();
      } else if (e.key === 'Enter' && appState.suggestionActiveIdx >= 0) {
        e.preventDefault();
        selectSearchSuggestion(appState.currentSuggestions[appState.suggestionActiveIdx]);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeSearchSuggestions();
      }
    });
  }

  document.addEventListener('click', (e) => {
    if (els.searchWrap && !els.searchWrap.contains(e.target)) {
      closeSearchSuggestions();
    }
  });

  if (els.searchClearBtn) {
    els.searchClearBtn.addEventListener('click', () => {
      appState.searchQuery = '';
      if (els.searchInput) {
        els.searchInput.value = '';
        els.searchInput.focus();
      }
      closeSearchSuggestions();
      appState.activeCategoryId = null;
      renderAll();
    });
  }

  if (els.miniSearchBtn) {
    els.miniSearchBtn.addEventListener('click', () => {
      if (!els.searchInput) return;
      const top = Math.max(0, els.searchInput.getBoundingClientRect().top + window.scrollY - stickyOffset - 12);
      window.scrollTo({
        top,
        behavior: reducedMotionQuery.matches ? 'auto' : 'smooth',
      });
      window.setTimeout(() => els.searchInput.focus({ preventScroll: true }), 220);
    });
  }

  if (els.fabTop) {
    els.fabTop.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: reducedMotionQuery.matches ? 'auto' : 'smooth',
      });
    });
  }
}

function registerServiceWorker() {
  if (
    'serviceWorker' in navigator &&
    (window.location.protocol === 'https:' || window.location.protocol === 'http:')
  ) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
}

// =========================================================
// CUSTOMER CART & WHATSAPP ORDER CHECKOUT
// =========================================================
function getCartKey(itemId, sizeLabel) {
  return sizeLabel ? `${itemId}::${sizeLabel}` : itemId;
}

function getCartTotals() {
  let count = 0;
  let total = 0;
  for (const entry of appState.cart.values()) {
    count += entry.qty;
    total += entry.qty * entry.unitPrice;
  }
  return { count, total };
}

function changeCartQty(itemMeta, delta) {
  const existing = appState.cart.get(itemMeta.key);
  const nextQty = (existing ? existing.qty : 0) + delta;
  if (nextQty <= 0) {
    appState.cart.delete(itemMeta.key);
  } else {
    appState.cart.set(itemMeta.key, { ...itemMeta, qty: nextQty });
  }
  updateCartBar();
  if (!els.checkoutModal.hidden) {
    renderCheckoutModal();
  }
}

function updateCartBar() {
  if (!els.cartBar) return;
  const { count, total } = getCartTotals();
  const visible = count > 0 && !appState.isEditing;
  els.cartBar.hidden = !visible;
  document.body.classList.toggle('has-cart', visible);

  if (visible) {
    els.cartBarCount.textContent = `${count} ${count === 1 ? 'item' : 'items'}`;
    els.cartBarTotal.textContent = `₹${total}`;
  } else if (!els.checkoutModal.hidden) {
    closeCheckoutModal();
  }
}

function renderCheckoutModal() {
  if (!els.checkoutItemsList) return;
  els.checkoutItemsList.replaceChildren();
  const { total } = getCartTotals();

  for (const entry of appState.cart.values()) {
    const row = document.createElement('div');
    row.className = 'checkout-item-row';

    const info = document.createElement('div');
    info.className = 'checkout-item-info';
    const nameEl = document.createElement('span');
    nameEl.className = 'checkout-item-name';
    nameEl.textContent = entry.sizeLabel ? `${entry.name_en} (${entry.sizeLabel})` : entry.name_en;
    const subEl = document.createElement('span');
    subEl.className = 'checkout-item-sub';
    subEl.textContent = `₹${entry.unitPrice} each`;
    info.append(nameEl, subEl);

    const right = document.createElement('div');
    right.className = 'checkout-item-right';

    const stepper = document.createElement('div');
    stepper.className = 'qty-stepper';

    const minusBtn = document.createElement('button');
    minusBtn.type = 'button';
    minusBtn.className = 'qty-btn';
    minusBtn.textContent = '−';
    minusBtn.setAttribute('aria-label', `Decrease ${entry.name_en}`);
    minusBtn.addEventListener('click', () => {
      changeCartQty(entry, -1);
      renderAll();
    });

    const val = document.createElement('span');
    val.className = 'qty-val';
    val.textContent = String(entry.qty);

    const plusBtn = document.createElement('button');
    plusBtn.type = 'button';
    plusBtn.className = 'qty-btn';
    plusBtn.textContent = '＋';
    plusBtn.setAttribute('aria-label', `Increase ${entry.name_en}`);
    plusBtn.addEventListener('click', () => {
      changeCartQty(entry, 1);
      renderAll();
    });

    stepper.append(minusBtn, val, plusBtn);

    const linePrice = document.createElement('span');
    linePrice.className = 'checkout-line-price';
    linePrice.textContent = `₹${entry.qty * entry.unitPrice}`;

    right.append(stepper, linePrice);
    row.append(info, right);
    els.checkoutItemsList.appendChild(row);
  }

  els.checkoutGrandTotal.textContent = `₹${total}`;
}

function openCheckoutModal() {
  if (appState.cart.size === 0) return;
  renderCheckoutModal();
  els.checkoutModal.hidden = false;
  document.body.classList.add('modal-open');
  window.setTimeout(() => els.btnSendWhatsapp?.focus(), 30);
}

function closeCheckoutModal() {
  if (!els.checkoutModal || els.checkoutModal.hidden) return;
  els.checkoutModal.hidden = true;
  if (
    els.lightbox.hidden &&
    els.confirmModal.hidden &&
    document.getElementById('login-modal').hidden &&
    document.getElementById('qr-modal').hidden
  ) {
    document.body.classList.remove('modal-open');
  }
}

export function buildWhatsAppOrderUrl() {
  const settings = getCurrentMenu().settings || SEED_MENU.settings;
  const rawDigits = String(settings.phone || '7219870156').replace(/\D/g, '');
  const waNumber = rawDigits.length === 10 ? `91${rawDigits}` : rawDigits || '917219870156';
  const cafeName = settings.name || 'Shree Foodies Cafe';

  const tableNo = els.checkoutTableInput?.value.trim() || '';
  const customerName = els.checkoutNameInput?.value.trim() || '';
  const note = els.checkoutNoteInput?.value.trim() || '';

  const lines = [`*New Order — ${cafeName}*`];
  if (appState.orderType === 'Dine-in') {
    lines.push(tableNo ? `Order Type: Dine-in (${tableNo})` : 'Order Type: Dine-in');
  } else {
    lines.push('Order Type: Takeaway');
  }
  if (customerName) lines.push(`Customer: ${customerName}`);

  lines.push('', '*Items:*');
  let idx = 1;
  let total = 0;
  for (const entry of appState.cart.values()) {
    const lineTotal = entry.qty * entry.unitPrice;
    total += lineTotal;
    const label = entry.sizeLabel ? `${entry.name_en} (${entry.sizeLabel})` : entry.name_en;
    lines.push(`${idx}. ${label} × ${entry.qty} — ₹${lineTotal}`);
    idx += 1;
  }

  lines.push('', `*Total: ₹${total}*`);
  if (note) lines.push(`Note: ${note}`);

  return `https://wa.me/${waNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
}

function initCartControls() {
  if (els.btnClearCart) {
    els.btnClearCart.addEventListener('click', () => {
      appState.cart.clear();
      updateCartBar();
      renderAll();
      showToast('Order cleared');
    });
  }

  if (els.btnOpenCheckout) {
    els.btnOpenCheckout.addEventListener('click', openCheckoutModal);
  }

  if (els.checkoutModal) {
    els.checkoutModal.querySelectorAll('[data-close-checkout]').forEach((el) => {
      el.addEventListener('click', closeCheckoutModal);
    });
  }

  if (els.orderTypeDineIn && els.orderTypeTakeaway) {
    const setType = (type) => {
      appState.orderType = type;
      const isDineIn = type === 'Dine-in';
      els.orderTypeDineIn.classList.toggle('is-active', isDineIn);
      els.orderTypeDineIn.setAttribute('aria-pressed', String(isDineIn));
      els.orderTypeTakeaway.classList.toggle('is-active', !isDineIn);
      els.orderTypeTakeaway.setAttribute('aria-pressed', String(!isDineIn));
      if (els.checkoutTableWrap) {
        els.checkoutTableWrap.hidden = !isDineIn;
      }
    };
    els.orderTypeDineIn.addEventListener('click', () => setType('Dine-in'));
    els.orderTypeTakeaway.addEventListener('click', () => setType('Takeaway'));
  }

  if (els.btnSendWhatsapp) {
    els.btnSendWhatsapp.addEventListener('click', () => {
      if (appState.cart.size === 0) return;
      const url = buildWhatsAppOrderUrl();
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && els.checkoutModal && !els.checkoutModal.hidden) {
      e.preventDefault();
      closeCheckoutModal();
    }
  });
}

// =========================================================
// BOOTSTRAP
// =========================================================
registerServiceWorker();
initSplash();
initStickyObservers();
initSearchAndTopControls();
initCartControls();
initLightboxEvents();
initOwnerTrigger();
initConnectivityAndErrorSafety();
loadInitialMenu();
