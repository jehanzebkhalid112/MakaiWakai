import { NextRequest } from 'next/server';
import { fail, ok, requireUser, isAdminResult } from '@/lib/api';
import { getDb } from '@/lib/db';
import { z } from '@/lib/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await requireUser();
  if (!isAdminResult(auth)) return fail('Please log in.', 401);
  const rows = await getDb()
    .prepare(
      `SELECT p.* FROM favorites f JOIN products p ON p.id = f.product_id
       WHERE f.user_id = ? ORDER BY f.created_at DESC`,
    )
    .all(auth.session.sub);
  return ok(rows);
}

export async function POST(request: NextRequest) {
  const auth = await requireUser();
  if (!isAdminResult(auth)) return fail('Please log in.', 401);
  const parsed = z.object({ productId: z.number().int().positive() }).safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return fail('Invalid product.');
  const db = getDb();
  const existing = await db.prepare('SELECT id FROM favorites WHERE user_id = ? AND product_id = ?').get(auth.session.sub, parsed.data.productId);
  if (existing) {
    await db.prepare('DELETE FROM favorites WHERE id = ?').run((existing as { id: number }).id);
    return ok({ favorite: false });
  }
  await db.prepare('INSERT INTO favorites (user_id, product_id) VALUES (?, ?)').run(auth.session.sub, parsed.data.productId);
  return ok({ favorite: true }, 201);
}
