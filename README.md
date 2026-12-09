# WishBloom — Every wish becomes a memory.

WishBloom is a full-stack birthday celebration and memory-sharing platform built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, and **Supabase** (PostgreSQL, Auth, Storage).

## Features Implemented

- **Brand Identity & Design System**: Custom floral & sparkle SVG logo (`public/logo.svg`, `public/icon.svg`), soft blush/ivory/champagne-gold/lavender palette, Cormorant Garamond + DM Sans typography, and light/dark theme toggle.
- **Public Marketing & Legal Pages**: `/`, `/how-it-works`, `/features`, `/about`, `/contact` (including Report an Issue), `/privacy`, `/terms`, `sitemap.xml`, and `robots.txt`.
- **Owner Accounts & Auth**: Sign up (`/signup`), Sign in (`/login`), Email verification (`/verify-email`), Password reset (`/forgot-password`), Account deletion, and protected `/dashboard/*` routes via Next.js middleware + server-side session checks.
- **4-Step Birthday Page Creation Wizard (`/dashboard/create`)**:
  - Birthday person info, portrait & cover image upload.
  - 6 visual themes (`Pastel Dreams`, `Elegant Gold`, `Midnight Celebration`, `Romantic Bloom`, `Minimal Elegance`, `Party Pop`) with live preview before publishing.
  - Accent palettes, countdown, anonymity, approval moderation, gallery visibility, optional manual-play background chime, and publish screen with Copy Link, WhatsApp share, and QR code download.
- **Public Birthday Page (`/birthday/[slug]`)**:
  - Dynamic Open Graph metadata, live timezone-accurate countdown, subtle confetti, searchable & paginated Wishes Wall, Masonry Photo Gallery with fullscreen Lightbox, and no-login Visitor Wish + Multi-Photo Upload modal with drag-and-drop and upload progress.
- **Owner Dashboard (`/dashboard/*`)**:
  - Overview stats & 7-day activity chart.
  - Wish moderation (approve / reject / delete / search / filter).
  - Photo moderation (approve / reject / delete / download).
  - Export approved wishes & photos as a branded **Birthday Memory Book PDF** (`jsPDF`) and **Photo Memories ZIP** (`JSZip`).
- **Security Controls**:
  - Magic-byte file signature validation (`JPEG`, `PNG`, `WebP`), randomized UUID filenames, private storage serving via `/api/photos/[id]` (blocking unapproved/pending/rejected photos from public requests), Zod validation, same-origin checks, sliding-window rate limiting, and HTTP security headers (CSP, HSTS, X-Frame-Options, nosniff).

---

## Storage Modes: Supabase Cloud vs. Local Dev Adapter

WishBloom does **not** pretend cloud services are connected when environment variables are absent:

1. **Production / Cloud Mode (Recommended)**: Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` in `.env.local` (or Vercel Environment Variables). WishBloom will use Supabase Auth, PostgreSQL with Row Level Security, and the private `birthday-memories` Supabase Storage bucket.
2. **Local Dev Adapter (Zero-Credential Local Testing)**: When Supabase environment variables are left blank, WishBloom runs with a local file-backed store under `.wishbloom-data/` (gitignored) and HMAC-SHA256 signed HTTP-only session cookies so every user journey can be tested locally. **Do not deploy Local Dev Adapter mode to serverless production** (serverless filesystems are ephemeral).

---

## Setup & Deployment Guide

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your credentials:

```bash
cp .env.example .env.local
```

Generate a strong `WISHBLOOM_SESSION_SECRET`:

```bash
openssl rand -hex 32
```

### 3. Configure Supabase (Database, Auth, Storage)

1. Create a new Supabase project at [supabase.com](https://supabase.com).
2. Open the Supabase **SQL Editor** and run the migration in `supabase/migrations/001_initial_schema.sql`.
   - This creates `profiles`, `birthday_pages`, `birthday_wishes`, `birthday_photos`, `page_analytics`, indexes, triggers, Row Level Security policies, and the private `birthday-memories` storage bucket.
3. In **Authentication → URL Configuration**, add your site URL and redirect URL:
   - `http://localhost:3000/auth/callback` (local)
   - `https://your-domain.vercel.app/auth/callback` (production)
4. Copy Project URL, Anon Key, and Service Role Key into `.env.local`.

### 4. Run Locally & Verify

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm dev
```

### 5. Deploy to Vercel

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the project in Vercel.
3. Add all variables from `.env.example` in **Vercel Project Settings → Environment Variables** (including `NEXT_PUBLIC_APP_URL` set to your production domain).
4. Deploy!

---

## Third-Party Limits & Security Notes

- **Supabase Free Tier**: Typically includes 500MB database storage, 1GB file storage, and 50,000 monthly active users on Supabase's free plan (check Supabase's current pricing before scaling).
- **Vercel Hobby Tier**: Free for personal/non-commercial projects with serverless execution and bandwidth limits.
- **Residual Risks**:
  - In-memory rate limiting (`src/lib/security/rate-limit.ts`) resets across serverless cold starts; for high-traffic production deployments, back rate limiting with Redis/Upstash.
  - No system can guarantee absolute immunity from attacks; always keep dependencies updated, rotate `SUPABASE_SERVICE_ROLE_KEY` and `WISHBLOOM_SESSION_SECRET` carefully, and never expose service role keys to client bundles.
