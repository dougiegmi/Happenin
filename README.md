# Happenin' 🎉

Your local social radar. Discover events near you.

## Stack
- React + Vite + Tailwind CSS
- Supabase (auth + database)
- Stripe (Pro subscriptions)
- OpenStreetMap / Leaflet (maps)
- Ticketmaster API (external events)

## Getting Started

### 1. Install dependencies
```bash
npm install
```

### 2. Set up environment variables
```bash
cp .env.example .env.local
```
Fill in your Supabase, Stripe, and Ticketmaster keys.

### 3. Set up Supabase
- Create a project at supabase.com
- Go to SQL Editor
- Paste and run the contents of `supabase_schema.sql`
- This creates all tables and seeds sample events

### 4. Configure Supabase Auth
- Supabase Dashboard → Authentication → URL Configuration
- Site URL: `https://your-vercel-url.vercel.app`
- Redirect URLs:
  - `https://your-vercel-url.vercel.app`
  - `https://your-vercel-url.vercel.app/**`
  - `http://localhost:5173`
  - `http://localhost:5173/**`

### 5. Set up Stripe
- Create a product: "Happenin' Pro" — $4.99/month
- Copy the Price ID (starts with `price_`)
- Add to VITE_STRIPE_PRICE_ID in your env

### 6. Run locally
```bash
npm run dev
```

### 7. Deploy to Vercel
- Push to GitHub
- Import repo in Vercel
- Framework: Vite
- Add all env variables from .env.example
- Deploy

## Pages
- `/` — Discover feed
- `/search` — Search events
- `/calendar` — Calendar view
- `/map` — Map view
- `/profile` — User profile + Pro upgrade
- `/event/:id` — Event detail
- `/auth/callback` — Magic link handler
- `/admin` — Admin dashboard (password protected)

## Environment Variables

| Variable | Description |
|---|---|
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon/public key |
| `VITE_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key |
| `VITE_STRIPE_PRICE_ID` | Stripe price ID for Pro plan |
| `VITE_TICKETMASTER_API_KEY` | Ticketmaster Discovery API key |
| `VITE_ADMIN_PASSWORD` | Password for /admin dashboard |
