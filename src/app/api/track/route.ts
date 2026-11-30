import { NextRequest } from 'next/server';
import { fail, ok } from '@/lib/api';
import { getDb } from '@/lib/db';
import { trackSchema } from '@/lib/validation';
import { getSettings } from '@/lib/settings';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const parsed = trackSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return fail('Enter your order number and phone number.', 400);

  const order = (await getDb()
    .prepare('SELECT order_number, status, order_type, total, created_at, currency, payment_status FROM orders WHERE order_number = ? AND phone = ?')
    .get(parsed.data.orderNumber.toUpperCase(), parsed.data.phone)) as
    | { order_number: string; status: string; order_type: string; total: number; created_at: string; currency: string; payment_status: string }
    | undefined;
  if (!order) return fail('No order matches those details. Check the number and phone number.', 404);

  const items = (await getDb()
    .prepare('SELECT name_snapshot, quantity, size_name, options_json FROM order_items WHERE order_id = (SELECT id FROM orders WHERE order_number = ?)')
    .all(order.order_number)) as { name_snapshot: string; quantity: number; size_name: string; options_json: string }[];

  return ok({ ...order, items, estimatedMinutes: (await getSettings()).estimated_prep_minutes });
}
