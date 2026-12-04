# Shree Foodies Cafe — Digital QR Menu

A fast, mobile-first digital menu website for **Shree Foodies Cafe (Jalgaon - Muktainagar, India)** with inline Owner editing, compressed photo uploads, and a built-in table QR generator.

- **Frontend:** Plain HTML + CSS + Vanilla JS (ES modules, zero build step)
- **Backend:** Supabase (Postgres + RLS, Storage bucket `menu-photos`, and `admin` Edge Function)
- **Hosting:** Static hosting on Vercel or Netlify

---

## Project Structure

```text
├── index.html                  # Semantic menu markup, splash, modals, Open Graph tags
├── styles.css                  # Dark chocolate & golden theme, responsive grid, animations
├── app.js                      # Customer menu, splash, category scroll sync, lightbox, cache
├── admin.js                    # Owner inline editor, image compression, QR generator
├── config.js                   # Public Supabase URL & anon key configuration
├── assets/
│   └── logo.png                # Cafe circular logo & favicon
├── supabase/
│   ├── config.toml             # Edge function gateway config (verify_jwt = false)
│   ├── migrations/
│   │   └── 001_init.sql        # Tables, RLS policies, storage bucket, save_menu_transaction RPC
│   ├── seed.sql                # Pre-loaded Shree Foodies Cafe menu (₹ prices + Marathi)
│   └── functions/
│       └── admin/
│           └── index.ts        # Password check, rate limiting, HMAC JWT, uploads, atomic save
└── README.md
```

---

## Step-by-Step Setup Instructions

### 1. Create a Supabase Project
1. Sign in to [supabase.com](https://supabase.com/) and click **New project**.
2. Choose an organization, enter a project name (e.g., `shree-foodies-menu`), pick the **Mumbai (`ap-south-1`)** region for lowest latency in Maharashtra, set a database password, and click **Create new project**.
3. Wait ~1–2 minutes for provisioning to finish.

### 2. Run the SQL Migration & Seed Data
1. In the Supabase Dashboard, open **SQL Editor** → **New query**.
2. Copy the entire contents of `supabase/migrations/001_init.sql`, paste it into the editor, and click **Run**.
   - This creates `settings`, `categories`, `items`, and `admin_rate_limits`, enables Row Level Security (public `SELECT` only), creates the `save_menu_transaction` RPC function, and sets up the `menu-photos` storage bucket with public read access.
3. Open another **New query**, paste `supabase/seed.sql`, and click **Run**.
   - This populates all 6 categories and 49 pure-veg items with English & Marathi names and `₹` prices.

### 3. Verify the Storage Bucket (`menu-photos`)
1. Go to **Storage** in the Supabase Dashboard.
2. Confirm the `menu-photos` bucket exists and has **Public** enabled (created automatically by `001_init.sql`).
   - If you ever need to create it manually in the dashboard: click **New bucket**, name it `menu-photos`, toggle **Public bucket** ON, set file size limit to `2 MB`, and allow `image/webp`, `image/jpeg`, `image/png`.

### 4. Deploy the `admin` Edge Function & Set `ADMIN_PASSWORD`
Install the [Supabase CLI](https://supabase.com/docs/guides/cli) if you haven't already, then run these commands from the project folder:

```bash
# 1. Log in to Supabase CLI
npx supabase login

# 2. Link to your project (find Project Ref in Dashboard -> Project Settings -> General)
npx supabase link --project-ref YOUR_PROJECT_ID

# 3. Set your secret admin password (letters, numbers, and symbols allowed)
npx supabase secrets set ADMIN_PASSWORD="YourStrongAdminPassword!123"

# 4. Deploy the admin Edge Function
npx supabase functions deploy admin --no-verify-jwt
```

> **Security note:** `ADMIN_PASSWORD` and `SUPABASE_SERVICE_ROLE_KEY` stay strictly on Supabase servers. Never place them in `config.js` or any frontend file.

### 5. Configure `config.js`
1. In the Supabase Dashboard, go to **Project Settings → API**.
2. Copy your **Project URL** (e.g. `https://abcdefghijkl.supabase.co`) and **anon public** key.
3. Open `config.js` and replace the placeholders:

```js
const DEFAULT_CONFIG = {
  SUPABASE_URL: 'https://YOUR_PROJECT_ID.supabase.co',
  SUPABASE_ANON_KEY: 'YOUR_SUPABASE_ANON_KEY',
  ADMIN_FUNCTION_NAME: 'admin',
  STORAGE_BUCKET: 'menu-photos',
};
```

### 6. Deploy Static Site to Vercel or Netlify

#### Option A: Deploy to Vercel
1. Push this folder to a GitHub repository (or install Vercel CLI: `npm i -g vercel`).
2. With CLI from project root:
   ```bash
   npx vercel --prod
   ```
   - Framework Preset: **Other** (static)
   - Build Command: *(leave empty)*
   - Output Directory: `.`
3. Or connect the GitHub repo in [vercel.com](https://vercel.com) with Framework = **Other** and no build step.

#### Option B: Deploy to Netlify
1. Drag and drop the project folder onto [app.netlify.com/drop](https://app.netlify.com/drop), **or** deploy via CLI:
   ```bash
   npx netlify-cli deploy --prod --dir=.
   ```
2. If deploying from GitHub: Build command = *(empty)*, Publish directory = `.`.

### 7. Generate & Print Table QR Codes
1. Open your deployed website URL on your phone or laptop.
2. Scroll to the top of the hero header and tap **Owner**, then enter your `ADMIN_PASSWORD`.
3. Tap **QR code** in the gold top Editing bar.
4. Confirm the **Menu Website URL** (pre-filled with your live page URL) and keep **Include cafe logo in center** checked.
5. Click **Download PNG (1024px)** — this downloads `shree-foodies-menu-qr.png` (high-resolution 1024×1024px, error-correction H, crisp white quiet zone).
6. Print on 3×3 inch or 4×4 inch table tent cards / laminated stickers. Test scanning with a phone camera before printing a full batch.

---

## Owner Quick Guide (Daily Menu Updates)

1. **Log in:** Tap **Owner** at the top right of the hero header and enter your admin password. (5 wrong tries lock login for 10 minutes.)
2. **Edit text inline:** Tap any text directly on the page — cafe tagline, phone number, the *Extra Cheese* banner, category names (English + Marathi), item names, prices (use `99/149` with sizes `7"|10"` for dual sizes), or footer text.
3. **Add or upload photos:** Tap **📷 Photo** on any item card to pick from your gallery or take a camera photo. Photos of any size are automatically compressed on your phone (high-quality WebP/JPEG strictly under 2 MB) before uploading.
4. **Mark Sold out / Popular / Reorder:** Use the **Sold out** toggle, **⭐ Popular** toggle, **↑ / ↓** arrows, or **🗑** delete button on any item or category. Use **＋ Add item** or **＋ Add category** to expand the menu.
5. **Save changes:** Tap **Save changes** in the bottom bar to publish everything in one atomic update. Customers see updates on their next page load. Tap **Discard** to undo unsaved edits, or **Logout** when finished.
