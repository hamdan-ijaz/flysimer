# FLYSIMER (Next.js)

Travel eSIM marketplace — browse eSIM packages by country/region, pay via Paddle, and receive the eSIM QR code/activation details by email. This is the Next.js rewrite of the frontend that previously ran on Vite (`flysimer-frontend`), replacing it so the site can use server-side rendering/ISR and its own API routes instead of calling a separate Laravel backend for public pages.

## Stack

- Next.js (Pages Router), Tailwind CSS
- Prisma (`prisma/schema.prisma`) against the same MySQL database the Laravel API (`flysimer-api`) uses, during the migration between the two
- [Paddle](https://www.paddle.com/) for checkout/payments
- [TripoSIM](https://triposim.com/) API for eSIM provisioning (QR code + activation details)
- Google Sign-In for login

## Structure

- `pages/` — public site (home, country/region pages via `[slug].js`, blog, plans, checkout, FAQ, legal pages) and `pages/admin/` (admin panel: orders, packages, pages, users, webhooks, blog, countries)
- `pages/api/v1/` — API routes backing both the public site and the admin panel (auth, checkout, orders, webhooks, cron endpoints, etc.)
- `components/`, `context/`, `hooks/`, `lib/` — shared UI, React context, hooks, and server-side helpers
- `workers/order-worker.mjs` — background worker (order processing, likely eSIM provisioning/queue handling)
- `middleware.js` — enforces the `ADMIN_ALLOWED_IPS` allowlist for `/admin` and `/api/v1/admin/*` in production
- `deploy/` — VPS nginx config + deployment notes for moving from the old static Vite build to this Next.js app under PM2 (port 3100)

## Setup

```bash
npm install
cp .env.example .env        # server-only secrets (DB, Paddle, TripoSIM, admin, etc.)
cp .env.local.example .env.local  # NEXT_PUBLIC_* client-side config, if provided
npx prisma generate
npm run dev
```

## Notes

- All `.env*` files are excluded from this repo (see `.gitignore`) — they hold real database credentials, Paddle/TripoSIM API keys, and admin secrets, not source code.
- `storage-logs/` (local dev mail logs) is also excluded — generated at runtime, not source.
- See `deploy/DEPLOY.md` for the VPS deployment steps (this app runs alongside the existing Laravel API, which is untouched by this migration).
