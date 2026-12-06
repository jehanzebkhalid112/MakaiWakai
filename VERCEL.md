# Vercel deployment (Supabase runtime)

## Why localhost worked but Vercel showed “This page couldn’t load”

The site used a local SQLite file (`data/makai-wakai.db`) as its database. That file is
git-ignored, and Vercel serverless functions have a read-only filesystem, so no page that
reads products, settings, FAQs, etc. could render. Every server-rendered page failed with a
server error.

The app now switches databases automatically:

| Environment | Database |
| --- | --- |
| Local (`npm run dev`) | SQLite — unchanged |
| Vercel (`VERCEL=1`) | Supabase Postgres via `SUPABASE_DB_URL` |

Supabase is no longer only a mirror — on Vercel it is the live database.

---

## 1. Prepare Supabase

### a. Apply the schema (one-time)

Supabase Dashboard → **SQL Editor** → paste the contents of `supabase/schema.sql` → **Run**.
It is safe to re-run. Alternatively, from your local machine:

```bash
npm run db:supabase:setup
```

### b. Copy the local data into Supabase (one-time, and after local admin changes)

```bash
npm run db:sync
```

This copies products, flavors, settings, FAQs, coupons, delivery zones, the admin user, etc.
into Supabase. Re-run it whenever you change catalog data locally. Orders placed on Vercel are
written directly to Supabase, so they are already there.

---

## 2. Add environment variables in Vercel

Vercel Dashboard → your project → **Settings** → **Environment Variables**.
Add these for **Production** (and Preview if you want previews to work too):

| Variable | Where to get it | Required |
| --- | --- | --- |
| `SESSION_SECRET` | Generate with `openssl rand -base64 32`. Use the same value on every deploy or sessions break. | Yes |
| `SUPABASE_DB_URL` | Supabase → Project Settings → Database → **Connection string → Session pooler** (`...pooler.supabase.com:5432/postgres`), with the database password filled in. | Yes |
| `SUPABASE_URL` | Supabase → Project Settings → API → Project URL (`https://<ref>.supabase.co`). | Yes |
| `SUPABASE_SECRET_KEY` | Supabase → Project Settings → API → **secret** key (`sb_secret_...`). Server-side only. | Yes |
| `NEXT_PUBLIC_SITE_URL` | Your Vercel URL, e.g. `https://makai-wakai.vercel.app` (no trailing slash). Used in order/tracking emails. | Yes |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Only needed if you re-run the seed script; the admin user lives in Supabase after `db:sync`. | No |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | For password reset and order emails. Without them emails are skipped. | No |
| `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_BUSINESS_NUMBER` | For order notifications. Without them only the click-to-chat link is used. | No |

All of these already exist in your local `.env.local` (except the generated secret if you need
a new one) — copy the values across. Never commit `.env.local`.

`VERCEL=1` is set automatically by Vercel; you do **not** need to add it. For local testing of
the Postgres path you can set `MW_RUNTIME_DB=postgres` in `.env.local`.

### Connection string notes

- Use the **session pooler** string (port 5432), not the direct `db.<ref>.supabase.com:5432`
  host — direct connections often fail from serverless IPs.
- Keep `sslmode=require` in the URL; the code also enables TLS.
- If you rotate the database password, update `SUPABASE_DB_URL` in Vercel and redeploy.

---

## 3. Deploy

```bash
git add .
git commit -m "Use Supabase as runtime database on Vercel"
git push
```

Or click **Redeploy** in Vercel after setting the variables. Then open the deployed URL and
check `/`, `/menu`, `/api/products` and `/admin`.

---

## Troubleshooting

- **Still “This page couldn’t load”**: open Vercel → Deployments → latest → **Runtime Logs**.
  A missing `SUPABASE_DB_URL`, a wrong password, or an unapplied schema are the usual causes.
- **`ENOENT: no such file or directory, mkdir '/var/task/data'`**: the deployment is still
  running the old SQLite-only build. Push/deploy the current code. The runtime now detects
  Vercel via `VERCEL`/`VERCEL_ENV`/`VERCEL_URL` and the `/var/task` working directory, so the
  SQLite branch can never execute on a serverless deployment.
- **`relation "products" does not exist`**: `supabase/schema.sql` was not applied.
- **Empty menu**: `npm run db:sync` was not run after applying the schema.
- **Login works locally but not on Vercel**: `SESSION_SECRET` must be set in Vercel; make sure
  you did not use the fallback development secret.
- **Dates look 5 hours off**: timestamps are stored as PKT wall-clock text in Supabase and
  converted back to UTC by `src/lib/db-postgres.ts`. Keep the `+5 hours` translation in sync
  with `supabase/schema.sql`.
- **Admin image upload fails on Vercel**: `/api/admin/upload` writes to `public/uploads`, which
  is read-only in a serverless deployment. Until uploads are moved to Supabase Storage, add new
  images to `public/` in the repo and redeploy, or upload them through the Supabase dashboard.
