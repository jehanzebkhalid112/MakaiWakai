import { NextRequest } from 'next/server';
import { z } from '@/lib/validation';
import { fail, ok, requireUser, isAdminResult } from '@/lib/api';
import { getDb } from '@/lib/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const schema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(7).max(20).regex(/^[0-9+\-\s()]+$/).optional().or(z.literal('')),
});

export async function GET() {
  const auth = await requireUser();
  if (!isAdminResult(auth)) return fail('Please log in.', 401);
  const db = getDb();
  const user = await db.prepare('SELECT id, name, email, phone, created_at FROM users WHERE id = ?').get(auth.session.sub);
  const addresses = await db.prepare('SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC').all(auth.session.sub);
  return ok({ user, addresses });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireUser();
  if (!isAdminResult(auth)) return fail('Please log in.', 401);
  const parsed = schema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return fail('Please check your details.', 400);
  await getDb()
    .prepare('UPDATE users SET name = ?, phone = ? WHERE id = ?')
    .run(parsed.data.name, parsed.data.phone || null, auth.session.sub);
  return ok({ updated: true });
}
