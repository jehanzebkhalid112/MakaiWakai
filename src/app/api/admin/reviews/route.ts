import { ok, fail, requireAdmin, isAdminResult } from '@/lib/api';
import { getDb } from '@/lib/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await requireAdmin();
  if (!isAdminResult(auth)) return auth.response;
  const reviews = await getDb()
    .prepare(
      `SELECT r.*, p.name AS product_name
       FROM reviews r LEFT JOIN products p ON p.id = r.product_id
       ORDER BY r.id DESC LIMIT 300`,
    )
    .all();
  return ok(reviews);
}
