import { NextRequest } from 'next/server';
import { fail, ok, parseId, requireAdmin, isAdminResult } from '@/lib/api';
import { getDb } from '@/lib/db';
import { flavorSchema } from '@/lib/validation';

export const runtime = 'nodejs';
type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Ctx) {
  const auth = await requireAdmin();
  if (!isAdminResult(auth)) return auth.response;
  const id = parseId((await params).id);
  if (!id) return fail('Invalid flavor.');
  const parsed = flavorSchema.partial().safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return fail('Please check the flavor details.', 400, parsed.error.flatten());

  const map: Record<string, string> = {
    name: 'name', slug: 'slug', tagline: 'tagline', description: 'description',
    moodKey: 'mood_key', image: 'image', isActive: 'is_active', sortOrder: 'sort_order',
  };
  const entries = Object.entries(parsed.data).filter(([key]) => key in map);
  const db = getDb();
  if (entries.length) {
    const sets = entries.map(([key]) => `${map[key]} = ?`);
    const values = entries.map(([key, value]) => (typeof value === 'boolean' ? (value ? 1 : 0) : value));
    await db.prepare(`UPDATE flavors SET ${sets.join(', ')} WHERE id = ?`).run(...values, id);
  }
  if (parsed.data.colors) {
    await db.prepare('UPDATE flavors SET colors_json = ? WHERE id = ?').run(JSON.stringify(parsed.data.colors), id);
  }
  return ok({ updated: id });
}

export async function DELETE(_request: NextRequest, { params }: Ctx) {
  const auth = await requireAdmin();
  if (!isAdminResult(auth)) return auth.response;
  const id = parseId((await params).id);
  if (!id) return fail('Invalid flavor.');
  await getDb().prepare('DELETE FROM flavors WHERE id = ?').run(id);
  return ok({ deleted: id });
}
