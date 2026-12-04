import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const BUCKET = 'menu-photos';
const TOKEN_TTL_SECONDS = 8 * 60 * 60; // 8 hours
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const LOCKOUT_MS = 10 * 60 * 1000; // 10 minutes
const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB hard cap (client compresses all uploads <= 2 MB)

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-admin-token',
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...CORS_HEADERS,
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function getClientIp(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return (
    req.headers.get('cf-connecting-ip')?.trim() ||
    req.headers.get('x-real-ip')?.trim() ||
    'unknown'
  );
}

function base64UrlEncode(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecode(str: string): Uint8Array {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (str.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function constantTimeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

async function constantTimeEqualStrings(a: string, b: string): Promise<boolean> {
  const enc = new TextEncoder();
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(a)),
    crypto.subtle.digest('SHA-256', enc.encode(b)),
  ]);
  return constantTimeEqualBytes(new Uint8Array(hashA), new Uint8Array(hashB));
}

async function getSigningKey(serviceRoleKey: string, adminPassword: string): Promise<CryptoKey> {
  const rawSecret =
    Deno.env.get('ADMIN_JWT_SECRET') || `${serviceRoleKey}::${adminPassword}::shree-foodies-admin`;
  const keyMaterial = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(rawSecret),
  );
  return crypto.subtle.importKey(
    'raw',
    keyMaterial,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  );
}

async function issueAdminJwt(key: CryptoKey): Promise<{ token: string; expiresAt: number }> {
  const nowSec = Math.floor(Date.now() / 1000);
  const expSec = nowSec + TOKEN_TTL_SECONDS;
  const enc = new TextEncoder();

  const header = base64UrlEncode(enc.encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' })));
  const payload = base64UrlEncode(
    enc.encode(JSON.stringify({ role: 'admin', iat: nowSec, exp: expSec })),
  );
  const signingInput = `${header}.${payload}`;
  const sigBuf = await crypto.subtle.sign('HMAC', key, enc.encode(signingInput));
  const signature = base64UrlEncode(new Uint8Array(sigBuf));

  return {
    token: `${signingInput}.${signature}`,
    expiresAt: expSec * 1000,
  };
}

async function verifyAdminJwt(
  token: string | null,
  key: CryptoKey,
): Promise<{ valid: true; expiresAt: number } | { valid: false; reason: string }> {
  if (!token) return { valid: false, reason: 'Missing admin token' };
  const parts = token.split('.');
  if (parts.length !== 3) return { valid: false, reason: 'Malformed token' };

  const [headerB64, payloadB64, sigB64] = parts;
  try {
    const enc = new TextEncoder();
    const expectedSigBuf = await crypto.subtle.sign(
      'HMAC',
      key,
      enc.encode(`${headerB64}.${payloadB64}`),
    );
    const expectedSig = new Uint8Array(expectedSigBuf);
    const providedSig = base64UrlDecode(sigB64);

    if (!constantTimeEqualBytes(expectedSig, providedSig)) {
      return { valid: false, reason: 'Invalid token signature' };
    }

    const payloadJson = new TextDecoder().decode(base64UrlDecode(payloadB64));
    const payload = JSON.parse(payloadJson);
    const nowSec = Math.floor(Date.now() / 1000);
    if (payload?.role !== 'admin' || typeof payload?.exp !== 'number') {
      return { valid: false, reason: 'Invalid token claims' };
    }
    if (payload.exp <= nowSec) {
      return { valid: false, reason: 'Session expired' };
    }
    return { valid: true, expiresAt: payload.exp * 1000 };
  } catch {
    return { valid: false, reason: 'Invalid token' };
  }
}

function extractAdminToken(req: Request): string | null {
  const headerToken = req.headers.get('x-admin-token')?.trim();
  if (headerToken) return headerToken;
  const auth = req.headers.get('authorization')?.trim();
  if (auth && auth.toLowerCase().startsWith('bearer ')) {
    return auth.slice(7).trim();
  }
  return null;
}

function extractStoragePath(photoUrl: string, supabaseUrl: string): string | null {
  if (typeof photoUrl !== 'string' || !photoUrl) return null;
  const normalizedBase = supabaseUrl.replace(/\/+$/, '');
  const prefix = `${normalizedBase}/storage/v1/object/public/${BUCKET}/`;
  if (!photoUrl.startsWith(prefix)) return null;
  const relPath = decodeURIComponent(photoUrl.slice(prefix.length).split('?')[0]);
  if (!relPath || relPath.includes('..') || relPath.startsWith('/')) return null;
  return relPath;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const adminPassword = Deno.env.get('ADMIN_PASSWORD');

  if (!supabaseUrl || !serviceRoleKey || !adminPassword) {
    return jsonResponse({ error: 'Server configuration incomplete' }, 500);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const signingKey = await getSigningKey(serviceRoleKey, adminPassword);
  const contentType = req.headers.get('content-type') || '';

  // 1. Multipart form-data: Photo Upload
  if (contentType.includes('multipart/form-data')) {
    const tokenCheck = await verifyAdminJwt(extractAdminToken(req), signingKey);
    if (!tokenCheck.valid) {
      return jsonResponse({ error: tokenCheck.reason }, 401);
    }

    let formData: FormData;
    try {
      formData = await req.formData();
    } catch {
      return jsonResponse({ error: 'Invalid form data' }, 400);
    }

    const file = formData.get('file');
    if (!(file instanceof File)) {
      return jsonResponse({ error: 'Missing image file' }, 400);
    }

    const mimeToExt: Record<string, string> = {
      'image/webp': 'webp',
      'image/jpeg': 'jpg',
      'image/png': 'png',
    };
    const ext = mimeToExt[file.type];
    if (!ext) {
      return jsonResponse({ error: 'Unsupported image format. Use WebP, JPEG, or PNG.' }, 400);
    }

    if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
      return jsonResponse(
        { error: `Image must be under ${Math.round(MAX_UPLOAD_BYTES / 1024)} KB` },
        400,
      );
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    const storagePath = `items/${crypto.randomUUID()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(storagePath, bytes, {
        contentType: file.type,
        cacheControl: '31536000',
        upsert: false,
      });

    if (uploadError) {
      return jsonResponse({ error: uploadError.message || 'Upload failed' }, 500);
    }

    const { data: pubData } = supabase.storage.from(BUCKET).getPublicUrl(storagePath);
    return jsonResponse({
      photo_url: pubData.publicUrl,
      path: storagePath,
      size: file.size,
    });
  }

  // 2. JSON Actions
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON body' }, 400);
  }

  const action = body?.action;

  // 2a. Login with rate limiting + constant-time comparison
  if (action === 'login') {
    const candidate = typeof body.password === 'string' ? body.password : '';
    const ip = getClientIp(req);
    const now = Date.now();

    const { data: limitRow } = await supabase
      .from('admin_rate_limits')
      .select('ip, attempts, window_started_at, locked_until')
      .eq('ip', ip)
      .maybeSingle();

    if (limitRow?.locked_until) {
      const lockedUntilMs = new Date(limitRow.locked_until).getTime();
      if (lockedUntilMs > now) {
        const retryAfterSeconds = Math.ceil((lockedUntilMs - now) / 1000);
        return jsonResponse(
          {
            error: 'Too many wrong attempts. Locked out for 10 minutes.',
            locked: true,
            retryAfterSeconds,
            lockedUntil: lockedUntilMs,
          },
          429,
        );
      }
    }

    const passwordMatches = await constantTimeEqualStrings(candidate, adminPassword);
    if (!passwordMatches) {
      const windowStartedMs = limitRow?.window_started_at
        ? new Date(limitRow.window_started_at).getTime()
        : 0;
      const withinWindow =
        limitRow &&
        !limitRow.locked_until &&
        windowStartedMs > 0 &&
        now - windowStartedMs < WINDOW_MS;

      const nextAttempts = withinWindow ? (limitRow.attempts || 0) + 1 : 1;
      const nextWindowStart = withinWindow
        ? limitRow.window_started_at
        : new Date(now).toISOString();

      if (nextAttempts >= MAX_ATTEMPTS) {
        const lockedUntilIso = new Date(now + LOCKOUT_MS).toISOString();
        await supabase.from('admin_rate_limits').upsert({
          ip,
          attempts: nextAttempts,
          window_started_at: nextWindowStart,
          locked_until: lockedUntilIso,
        });
        return jsonResponse(
          {
            error: 'Too many wrong attempts. Locked out for 10 minutes.',
            locked: true,
            retryAfterSeconds: Math.ceil(LOCKOUT_MS / 1000),
            lockedUntil: now + LOCKOUT_MS,
            remainingAttempts: 0,
          },
          429,
        );
      }

      await supabase.from('admin_rate_limits').upsert({
        ip,
        attempts: nextAttempts,
        window_started_at: nextWindowStart,
        locked_until: null,
      });

      return jsonResponse(
        {
          error: 'Incorrect password.',
          remainingAttempts: MAX_ATTEMPTS - nextAttempts,
        },
        401,
      );
    }

    // Successful login: clear rate-limit record & issue 8h signed JWT
    await supabase.from('admin_rate_limits').delete().eq('ip', ip);
    const { token, expiresAt } = await issueAdminJwt(signingKey);
    return jsonResponse({ token, expiresAt });
  }

  // All other actions require a valid admin token
  const tokenCheck = await verifyAdminJwt(extractAdminToken(req), signingKey);
  if (!tokenCheck.valid) {
    return jsonResponse({ error: tokenCheck.reason }, 401);
  }

  // 2b. Verify token
  if (action === 'verify') {
    return jsonResponse({ valid: true, expiresAt: tokenCheck.expiresAt });
  }

  // 2c. Save full menu in one Postgres transaction
  if (action === 'save-menu') {
    const settings = body.settings;
    const categories = body.categories;
    const items = body.items;
    const deletePhotoUrls = Array.isArray(body.deletePhotoUrls) ? body.deletePhotoUrls : [];

    if (!settings || typeof settings !== 'object' || !Array.isArray(categories) || !Array.isArray(items)) {
      return jsonResponse({ error: 'Invalid menu payload' }, 400);
    }

    const { error: rpcError } = await supabase.rpc('save_menu_transaction', {
      p_settings: settings,
      p_categories: categories,
      p_items: items,
    });

    if (rpcError) {
      return jsonResponse({ error: rpcError.message || 'Failed to save menu' }, 500);
    }

    // Delete replaced/removed photos only if no remaining item references them
    const activeUrls = new Set(
      items
        .map((item) => (item && typeof item === 'object' ? (item as { photo_url?: unknown }).photo_url : null))
        .filter((u): u is string => typeof u === 'string' && u.length > 0),
    );

    const pathsToDelete = Array.from(
      new Set(
        deletePhotoUrls
          .filter((u): u is string => typeof u === 'string' && !activeUrls.has(u))
          .map((u) => extractStoragePath(u, supabaseUrl))
          .filter((p): p is string => Boolean(p)),
      ),
    );

    if (pathsToDelete.length > 0) {
      await supabase.storage.from(BUCKET).remove(pathsToDelete);
    }

    return jsonResponse({ ok: true, deletedPhotos: pathsToDelete.length });
  }

  // 2d. Clean up discarded temporary photo uploads
  if (action === 'delete-photos') {
    const urls = Array.isArray(body.photoUrls) ? body.photoUrls : [];
    const { data: liveItems } = await supabase.from('items').select('photo_url');
    const liveUrls = new Set(
      (liveItems || []).map((row) => row.photo_url).filter((u): u is string => Boolean(u)),
    );

    const paths = Array.from(
      new Set(
        urls
          .filter((u): u is string => typeof u === 'string' && !liveUrls.has(u))
          .map((u) => extractStoragePath(u, supabaseUrl))
          .filter((p): p is string => Boolean(p)),
      ),
    );

    if (paths.length > 0) {
      await supabase.storage.from(BUCKET).remove(paths);
    }
    return jsonResponse({ ok: true, deletedPhotos: paths.length });
  }

  return jsonResponse({ error: 'Unknown action' }, 400);
});
