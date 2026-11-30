import { NextRequest } from 'next/server';
import { z } from '@/lib/validation';
import { fail, ok, parseId, requireAdmin, isAdminResult } from '@/lib/api';
import { getDb } from '@/lib/db';
import { scheduleOrderSync } from '@/lib/supabase-sync';

export const runtime = 'nodejs';
type Ctx = { params: Promise<{ id: string }> };

const updateSchema = z.object({
  status: z.enum(['order_received', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled']).optional(),
  paymentStatus: z.enum(['pending', 'awaiting_verification', 'paid', 'failed', 'refunded']).optional(),
  notes: z.string().max(500).optional(),
});

export async function GET(_request: NextRequest, { params }: Ctx) {
  const auth = await requireAdmin();
  if (!isAdminResult(auth)) return auth.response;
  const id = parseId((await params).id);
  if (!id) return fail('Invalid order.');
  const db = getDb();
  const order = await db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
  if (!order) return fail('Order not found.', 404);
  const items = await db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(id);
  const payments = await db.prepare('SELECT * FROM payments WHERE order_id = ?').all(id);
  return ok({ order, items, payments });
}

export async function PATCH(request: NextRequest, { params }: Ctx) {
  const auth = await requireAdmin();
  if (!isAdminResult(auth)) return auth.response;
  const id = parseId((await params).id);
  if (!id) return fail('Invalid order.');
  const parsed = updateSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return fail('Invalid update.', 400);

  const fields: string[] = [];
  const values: unknown[] = [];
  if (parsed.data.status) { fields.push('status = ?'); values.push(parsed.data.status); }
  if (parsed.data.paymentStatus) { fields.push('payment_status = ?'); values.push(parsed.data.paymentStatus); }
  if (parsed.data.notes !== undefined) { fields.push('notes = ?'); values.push(parsed.data.notes); }
  if (!fields.length) return fail('Nothing to update.');

  const db = getDb();
  const result = await db
    .prepare(`UPDATE orders SET ${fields.join(', ')}, updated_at = datetime('now') WHERE id = ?`)
    .run(...values, id);
  if (result.changes === 0) return fail('Order not found.', 404);

  if (parsed.data.paymentStatus) {
    await db.prepare('UPDATE payments SET status = ? WHERE order_id = ?').run(parsed.data.paymentStatus, id);
  }
  scheduleOrderSync(id);
  return ok({ updated: id });
}
