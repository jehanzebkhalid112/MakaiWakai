import { NextRequest } from 'next/server';
import { fail, ok, requireAdmin, isAdminResult } from '@/lib/api';
import { getDb } from '@/lib/db';
import { getFlavors } from '@/lib/catalog';
import { flavorSchema } from '@/lib/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  return ok(await getFlavors(false));
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin();
  if (!isAdminResult(auth)) return auth.response;
  const parsed = flavorSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return fail('Please check the flavor details.', 400, parsed.error.flatten());
  const f = parsed.data;
  const db = getDb();
  if (await db.prepare('SELECT id FROM flavors WHERE slug = ?').get(f.slug)) return fail('Slug already exists.', 409);
  const result = await db
    .prepare(
      `INSERT INTO flavors (slug, name, tagline, description, mood_key, colors_json, image, is_active, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(f.slug, f.name, f.tagline || null, f.description || null, f.moodKey, JSON.stringify(f.colors || {}), f.image || '', f.isActive === false ? 0 : 1, f.sortOrder ?? 0);
  return ok({ id: Number(result.lastInsertRowid) }, 201);
}
