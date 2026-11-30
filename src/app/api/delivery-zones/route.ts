import { NextRequest } from 'next/server';
import { fail, ok, parseId, requireAdmin, isAdminResult } from '@/lib/api';
import { getDb } from '@/lib/db';
import { zoneSchema } from '@/lib/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  return ok(await getDb().prepare('SELECT * FROM delivery_zones ORDER BY id').all());
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin();
  if (!isAdminResult(auth)) return auth.response;
  const parsed = zoneSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return fail('Please check the delivery zone.', 400);
  const z = parsed.data;
  const result = await getDb()
    .prepare('INSERT INTO delivery_zones (name, city, area_pattern, fee_pkr, min_order_pkr, estimated_minutes, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(z.name, z.city || null, z.areaPattern || null, z.fee, z.minOrder ?? 0, z.estimatedMinutes ?? null, z.isActive === false ? 0 : 1);
  return ok({ id: Number(result.lastInsertRowid) }, 201);
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdmin();
  if (!isAdminResult(auth)) return auth.response;
  const body = await request.json().catch(() => ({}));
  const id = parseId(String(body.id ?? ''));
  if (!id) return fail('Invalid zone.');
  const parsed = zoneSchema.partial().safeParse(body);
  if (!parsed.success) return fail('Please check the delivery zone.', 400);
  const map: Record<string, string> = {
    name: 'name', city: 'city', areaPattern: 'area_pattern', fee: 'fee_pkr',
    minOrder: 'min_order_pkr', estimatedMinutes: 'estimated_minutes', isActive: 'is_active',
  };
  const entries = Object.entries(parsed.data).filter(([key]) => key in map);
  if (!entries.length) return fail('Nothing to update.');
  const values = entries.map(([key, value]) => (typeof value === 'boolean' ? (value ? 1 : 0) : value));
  await getDb().prepare(`UPDATE delivery_zones SET ${entries.map(([key]) => `${map[key]} = ?`).join(', ')} WHERE id = ?`).run(...values, id);
  return ok({ updated: id });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdmin();
  if (!isAdminResult(auth)) return auth.response;
  const id = parseId(request.nextUrl.searchParams.get('id') || '');
  if (!id) return fail('Invalid zone.');
  await getDb().prepare('DELETE FROM delivery_zones WHERE id = ?').run(id);
  return ok({ deleted: id });
}
