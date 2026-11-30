import { NextRequest } from 'next/server';
import { fail, ok, parseId, requireUser, isAdminResult } from '@/lib/api';
import { getDb } from '@/lib/db';
import { addressSchema } from '@/lib/validation';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const auth = await requireUser();
  if (!isAdminResult(auth)) return fail('Please log in.', 401);
  const parsed = addressSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return fail('Please check your address.', 400);
  const a = parsed.data;
  const db = getDb();
  if (a.isDefault) await db.prepare('UPDATE addresses SET is_default = 0 WHERE user_id = ?').run(auth.session.sub);
  const result = await db
    .prepare(
      `INSERT INTO addresses (user_id, label, full_name, phone, address_line1, address_line2, city, area, postal_code, is_default)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(auth.session.sub, a.label || 'Home', a.fullName, a.phone, a.line1, a.line2 || null, a.city, a.area || null, a.postalCode || null, a.isDefault ? 1 : 0);
  return ok({ id: Number(result.lastInsertRowid) }, 201);
}

export async function DELETE(request: NextRequest) {
  const auth = await requireUser();
  if (!isAdminResult(auth)) return fail('Please log in.', 401);
  const id = parseId(request.nextUrl.searchParams.get('id') || '');
  if (!id) return fail('Invalid address.');
  await getDb().prepare('DELETE FROM addresses WHERE id = ? AND user_id = ?').run(id, auth.session.sub);
  return ok({ deleted: id });
}
