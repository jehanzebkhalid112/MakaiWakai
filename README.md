# Supabase

Locally the website runs on **SQLite** (`data/makai-wakai.db`) and Supabase keeps a copy.
On Vercel, Supabase is the **live runtime database** — see `VERCEL.md` for the deployment
checklist. Keep the mirror synced with `npm run db:sync` after changing local catalog data.

## Setup

```bash
npm run db:setup          # creates the local SQLite database
npm run db:seed           # seeds local settings, catalog, FAQs, coupon and admin user
npm run db:supabase:setup # applies supabase/schema.sql (tables, RPC helpers, grants)
npm run db:sync           # one-off full mirror of local SQLite data into Supabase
```

`SUPABASE_DB_URL` is only needed by `db:supabase:setup`; the mirror uses `SUPABASE_URL` + `SUPABASE_SECRET_KEY` server-side.

## Environment

Set in `.env.local` (never commit this file):

```dotenv
SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_SECRET_KEY=sb_secret_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
SUPABASE_DB_URL=postgresql://postgres.YOUR_PROJECT_REF:PASSWORD@YOUR_REGION.pooler.supabase.com:5432/postgres
```

The secret key is admin-level and is used only in server-side code. It is never sent to the browser.

## Order data

Every order is saved to SQLite first. Right after the local transaction commits, the complete order is copied to Supabase by `src/lib/supabase-sync.ts`:

- `orders`: customer name (`guest_name`), phone, email, order type, status, payment method/status, subtotal, discount, delivery fee, tax, total, and `city`, `area`, `street`, `house`, `delivery_instructions`. Custom orders also have `is_custom` and `custom_summary`.
- `order_items`: `name_snapshot`, `custom_label`, `spice_level`, `size_name`, `options_json`, `instructions`, quantity, unit price and line total.
- `payments`: method, amount and status.

Order status/payment updates made in the admin panel are mirrored too. A failed mirror never blocks checkout; `npm run db:sync` can be re-run at any time to repair the full copy.

## Order confirmation notification

When an admin sets an order's status to `confirmed`, a row is written to the Supabase `notifications` table:

- `type` = `order_confirmed`
- `title` = `Order confirmed`
- `message` includes the order number, customer name, phone and total

Open Supabase → Table Editor → `notifications` to see it. Only one row per confirmed order is kept (re-confirming replaces it). If the order is deleted, the notification is removed by the foreign key cascade.
