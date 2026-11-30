import { NextRequest } from 'next/server';
import { z } from '@/lib/validation';
import { fail, ok, parseId, requireAdmin, isAdminResult } from '@/lib/api';
import { getDb } from '@/lib/db';
import { getCategories } from '@/lib/catalog';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const schema = z.object({
  name: z.string().min(2).max(80),
  slug: z.string().min(2).max(80).regex(/^[a-z0-9-]+$/),
  description: z.string().max(300).optional(),
  image: z.string().max(500).optional(),
  sortOrder: z.number().int().optional(),
  isActive: z.boolean().optional(),
});

export async function GET() {
  return ok(await getCategories(false));
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin();
  if (!isAdminResult(auth)) return auth.response;
  const parsed = schema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return fail('Please check the category details.', 400);
  const c = parsed.data;
  const db = getDb();
  if (await db.prepare('SELECT id FROM categories WHERE slug = ?').get(c.slug)) return fail('Slug already exists.', 409);
  const result = await db
    .prepare('INSERT INTO categories (slug, name, description, image, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?)')
    .run(c.slug, c.name, c.description || null, c.image || null, c.sortOrder ?? 0, c.isActive === false ? 0 : 1);
  return ok({ id: Number(result.lastInsertRowid) }, 201);
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdmin();
  if (!isAdminResult(auth)) return auth.response;
  const body = await request.json().catch(() => ({}));
  const id = parseId(String(body.id ?? ''));
  if (!id) return fail('Invalid category.');
  const parsed = schema.partial().safeParse(body);
  if (!parsed.success) return fail('Please check the category details.', 400);
  const c = parsed.data;
  const fields: [string, unknown][] = [
    ['name', c.name], ['slug', c.slug], ['description', c.description], ['image', c.image],
    ['sort_order', c.sortOrder], ['is_active', typeof c.isActive === 'boolean' ? (c.isActive ? 1 : 0) : undefined],
  ].filter(([, value]) => value !== undefined) as [string, unknown][];
  if (!fields.length) return fail('Nothing to update.');
  await getDb()
    .prepare(`UPDATE categories SET ${fields.map(([key]) => `${key} = ?`).join(', ')} WHERE id = ?`)
    .run(...fields.map(([, value]) => value), id);
  return ok({ updated: id });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdmin();
  if (!isAdminResult(auth)) return auth.response;
  const id = parseId(request.nextUrl.searchParams.get('id') || '');
  if (!id) return fail('Invalid category.');
  await getDb().prepare('DELETE FROM categories WHERE id = ?').run(id);
  return ok({ deleted: id });
}
