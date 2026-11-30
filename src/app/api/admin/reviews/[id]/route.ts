import { NextRequest } from 'next/server';
import { z } from '@/lib/validation';
import { fail, ok, parseId, requireAdmin, isAdminResult } from '@/lib/api';
import { getDb } from '@/lib/db';

export const runtime = 'nodejs';
type Ctx = { params: Promise<{ id: string }> };

const schema = z.object({
  status: z.enum(['pending', 'approved', 'hidden']).optional(),
  adminReply: z.string().max(1000).optional(),
});

export async function PATCH(request: NextRequest, { params }: Ctx) {
  const auth = await requireAdmin();
  if (!isAdminResult(auth)) return auth.response;
  const id = parseId((await params).id);
  if (!id) return fail('Invalid review.');
  const parsed = schema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return fail('Invalid update.');
  const fields: string[] = [];
  const values: unknown[] = [];
  if (parsed.data.status) { fields.push('status = ?'); values.push(parsed.data.status); }
  if (parsed.data.adminReply !== undefined) { fields.push('admin_reply = ?'); values.push(parsed.data.adminReply); }
  if (!fields.length) return fail('Nothing to update.');
  await getDb().prepare(`UPDATE reviews SET ${fields.join(', ')} WHERE id = ?`).run(...values, id);
  return ok({ updated: id });
}

export async function DELETE(_request: NextRequest, { params }: Ctx) {
  const auth = await requireAdmin();
  if (!isAdminResult(auth)) return auth.response;
  const id = parseId((await params).id);
  if (!id) return fail('Invalid review.');
  await getDb().prepare('DELETE FROM reviews WHERE id = ?').run(id);
  return ok({ deleted: id });
}
