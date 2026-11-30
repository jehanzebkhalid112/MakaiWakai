import { ok } from '@/lib/api';
import { getDb } from '@/lib/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const rows = await getDb()
    .prepare(
      `SELECT code, description, type, value, min_order, expires_at
       FROM coupons
       WHERE is_active = 1 AND (starts_at IS NULL OR julianday(starts_at) <= julianday('now'))
         AND (expires_at IS NULL OR julianday(expires_at) >= julianday('now'))
       ORDER BY id DESC`,
    )
    .all();
  return ok(rows);
}
