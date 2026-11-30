import { ok, fail, requireAdmin, isAdminResult } from '@/lib/api';
import { getDb } from '@/lib/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await requireAdmin();
  if (!isAdminResult(auth)) return auth.response;
  const customers = await getDb()
    .prepare(
      `SELECT u.id, u.name, u.email, u.phone, u.created_at,
        COUNT(o.id) AS order_count, COALESCE(SUM(o.total),0) AS total_spending
       FROM users u LEFT JOIN orders o ON o.user_id = u.id
       WHERE u.role = 'customer' GROUP BY u.id ORDER BY total_spending DESC`,
    )
    .all();
  return ok(customers);
}
