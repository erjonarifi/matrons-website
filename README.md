# Matrons — Luxury Dress Showcase

A full-stack luxury fashion website built with Next.js 14, Supabase, Cloudinary, and Tailwind CSS. Supports 5 languages: Albanian (default), English, Macedonian, German, French.

---

## Tech Stack

| Technology | Purpose |
|---|---|
| Next.js 14 (App Router) | Framework |
| Supabase | Database + Auth |
| Cloudinary | Image storage |
| Vercel | Hosting |
| Tailwind CSS | Styling |
| next-intl | Internationalization |
| @tiptap/react | Rich text editor |
| @dnd-kit | Drag-and-drop |
| embla-carousel-react | Mobile image gallery |

---

## Setup

### 1. Clone & install

```bash
git clone <repo-url>
cd matrons-website
npm install
```

### 2. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. In **SQL Editor**, run the migration file: `supabase/migrations/001_initial.sql`
3. In **Project Settings → API**, copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY`
4. In **Authentication → Email Templates**, configure your email templates
5. In **Authentication → URL Configuration**, add your site URL

### 3. Set up Cloudinary

1. Create a free account at [cloudinary.com](https://cloudinary.com)
2. In the **Dashboard**, copy:
   - `Cloud name` → `CLOUDINARY_CLOUD_NAME`
   - `API Key` → `CLOUDINARY_API_KEY`
   - `API Secret` → `CLOUDINARY_API_SECRET`

### 4. Configure environment

```bash
cp .env.example .env.local
# Fill in all values in .env.local
```

### 5. Add your logo

Drop your logo image at `public/logo.png` (recommended size: 200×200px, transparent background, gold phoenix on dark).

### 6. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — it will redirect to `/sq` (Albanian).

### 7. Create the first admin user

1. Sign up via `/sq/signup`
2. In Supabase **Table Editor → profiles**, find your user row
3. Change `role` from `client` to `admin`
4. You now have full access to `/sq/admin`

---

## Deploy to Vercel

1. Push to a GitHub repository
2. Go to [vercel.com](https://vercel.com), import the repo
3. Add all environment variables from `.env.example`
4. Deploy

The site is optimized for Vercel's free tier. Images are served via Cloudinary CDN.

---

## Project Structure

```
src/
├── app/
│   ├── [locale]/           # All pages under locale prefix
│   │   ├── page.tsx        # Homepage
│   │   ├── dresses/        # Dress listing + detail
│   │   ├── collections/    # Collections
│   │   ├── login/          # Auth pages
│   │   ├── signup/
│   │   ├── forgot-password/
│   │   ├── dashboard/      # Client saved dresses
│   │   └── admin/          # Admin panel
│   └── api/
│       ├── upload/         # Cloudinary upload (server-side signed)
│       ├── delete-image/   # Cloudinary delete
│       └── auth/logout/    # Logout handler
├── components/
│   ├── layout/             # Navbar, Footer, LanguageSwitcher
│   ├── dresses/            # DressCard, DressGrid, DressGallery, etc.
│   ├── admin/              # BlockEditor, ImageUpload, DressForm, etc.
│   └── ui/                 # Button, Modal, Skeleton
├── lib/
│   ├── supabase/           # client.ts + server.ts
│   ├── cloudinary.ts
│   └── utils.ts
├── types/                  # TypeScript types
├── i18n/                   # next-intl config
└── middleware.ts            # Locale routing
messages/                   # Translation files (sq, en, mk, de, fr)
supabase/
└── migrations/
    └── 001_initial.sql     # Full database schema
```

---

## i18n

Default language is **Albanian** (`sq`). URLs: `/sq/...`, `/en/...`, `/mk/...`, `/de/...`, `/fr/...`

The language switcher in the navbar switches locale and preserves the current page path. The preference is stored in a cookie.

---

## Admin Panel

Access `/sq/admin` (or any locale prefix). Requires `admin` role in the `profiles` table.

Features:
- **Dresses** — CRUD with cover image (cropped 1:1), gallery, content blocks, filter tags
- **Collections** — CRUD with cover image
- **Filters** — Create filter categories and options for the filter bar
- **Settings** — Instagram URL, homepage text
- **Clients** — View registered users, promote to admin

---

## Content Blocks

The dress detail page is built using flexible content blocks stored as JSONB:

| Type | Description |
|---|---|
| `heading` | Gold styled heading |
| `paragraph` | Rich text (Tiptap HTML) |
| `button` | CTA button (filled or outline) |
| `instagram_dm` | Full-width Instagram message button |
| `spacer` | Vertical space (sm/md/lg) |
| `image` | Full-width Cloudinary image |

---

## Image Uploads

All uploads go through `/api/upload` (server-side) — Cloudinary secrets are never exposed to the browser. Cover images are cropped to 1:1 square before upload using `react-image-crop`.
