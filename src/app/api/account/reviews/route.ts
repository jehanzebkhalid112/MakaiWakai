import { ok, fail, requireUser, isAdminResult } from '@/lib/api';
import { getDb } from '@/lib/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await requireUser();
  if (!isAdminResult(auth)) return fail('Please log in.', 401);
  const db = getDb();
  const eligible = await db
    .prepare(
      `SELECT oi.product_id, p.name AS product_name, p.slug AS product_slug, o.order_number, o.created_at,
              r.id AS review_id, r.status AS review_status, r.rating, r.body
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       LEFT JOIN products p ON p.id = oi.product_id
       LEFT JOIN reviews r ON r.product_id = oi.product_id AND r.user_id = o.user_id
       WHERE o.user_id = ? AND o.status = 'delivered' AND oi.product_id IS NOT NULL
       ORDER BY o.created_at DESC, oi.id DESC`,
    )
    .all(auth.session.sub);
  return ok(eligible);
}
