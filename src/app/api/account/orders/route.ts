import { ok, fail, requireUser, isAdminResult } from '@/lib/api';
import { getDb } from '@/lib/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await requireUser();
  if (!isAdminResult(auth)) return fail('Please log in.', 401);
  const orders = await getDb()
    .prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC, id DESC')
    .all(auth.session.sub);
  return ok(orders);
}
