import { NextRequest } from 'next/server';
import { fail, ok, parseId, requireAdmin, isAdminResult } from '@/lib/api';
import { getDb } from '@/lib/db';
import { couponSchema } from '@/lib/validation';
import { toUtcDate } from '@/lib/dates';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await requireAdmin();
  if (!isAdminResult(auth)) return auth.response;
  return ok(await getDb().prepare('SELECT * FROM coupons ORDER BY id DESC').all());
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin();
  if (!isAdminResult(auth)) return auth.response;
  const parsed = couponSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return fail('Please check the offer details.', 400, parsed.error.flatten());
  const c = parsed.data;
  const code = c.code.toUpperCase();
  const db = getDb();
  if (await db.prepare('SELECT id FROM coupons WHERE code = ?').get(code)) return fail('This code already exists.', 409);
  const result = await db
    .prepare(
      `INSERT INTO coupons (code, description, type, value, min_order, usage_limit, starts_at, expires_at, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(code, c.description || null, c.type, c.value, c.minOrder ?? 0, c.usageLimit ?? null, toUtcDate(c.startsAt) || null, toUtcDate(c.expiresAt) || null, c.isActive === false ? 0 : 1);
  return ok({ id: Number(result.lastInsertRowid) }, 201);
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdmin();
  if (!isAdminResult(auth)) return auth.response;
  const body = await request.json().catch(() => ({}));
  const id = parseId(String(body.id ?? ''));
  if (!id) return fail('Invalid offer.');
  const parsed = couponSchema.partial().safeParse(body);
  if (!parsed.success) return fail('Please check the offer details.', 400);
  const map: Record<string, string> = {
    code: 'code', description: 'description', type: 'type', value: 'value', minOrder: 'min_order',
    usageLimit: 'usage_limit', startsAt: 'starts_at', expiresAt: 'expires_at', isActive: 'is_active',
  };
  const entries = Object.entries(parsed.data).filter(([key]) => key in map);
  if (!entries.length) return fail('Nothing to update.');
  const values = entries.map(([key, value]) => {
    if (key === 'startsAt' || key === 'expiresAt') return toUtcDate(value as string) || null;
    if (typeof value === 'boolean') return value ? 1 : 0;
    if (key === 'code') return String(value).toUpperCase();
    return value;
  });
  await getDb().prepare(`UPDATE coupons SET ${entries.map(([key]) => `${map[key]} = ?`).join(', ')} WHERE id = ?`).run(...values, id);
  return ok({ updated: id });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdmin();
  if (!isAdminResult(auth)) return auth.response;
  const id = parseId(request.nextUrl.searchParams.get('id') || '');
  if (!id) return fail('Invalid offer.');
  await getDb().prepare('DELETE FROM coupons WHERE id = ?').run(id);
  return ok({ deleted: id });
}
