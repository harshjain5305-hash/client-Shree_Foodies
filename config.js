// Shree Foodies Cafe — Public Frontend Configuration
// Replace these placeholders with your Supabase Project URL and public Anon Key.
// NEVER put your ADMIN_PASSWORD or SUPABASE_SERVICE_ROLE_KEY in this file.

const DEFAULT_CONFIG = {
  SUPABASE_URL: 'https://utlmbymhmzjkoddbuddf.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_CNt0CkL7qEsradq1U8-uYg_bzE8IXpN',
  ADMIN_FUNCTION_NAME: 'admin',
  STORAGE_BUCKET: 'menu-photos',
};

const runtimeOverride =
  typeof window !== 'undefined' && window.__SFC_CONFIG__ && typeof window.__SFC_CONFIG__ === 'object'
    ? window.__SFC_CONFIG__
    : {};

export const CONFIG = Object.freeze({
  ...DEFAULT_CONFIG,
  ...runtimeOverride,
});

export function isSupabaseConfigured() {
  return (
    Boolean(CONFIG.SUPABASE_URL) &&
    !CONFIG.SUPABASE_URL.includes('YOUR_PROJECT_ID') &&
    Boolean(CONFIG.SUPABASE_ANON_KEY) &&
    !CONFIG.SUPABASE_ANON_KEY.includes('YOUR_SUPABASE_ANON_KEY')
  );
}
