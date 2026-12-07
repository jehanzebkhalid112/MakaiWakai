import { NextRequest } from 'next/server';
import { fail, ok, requireAdmin, isAdminResult } from '@/lib/api';
import { getDb } from '@/lib/db';
import { readSession } from '@/lib/auth';
import { generateOrderNumber, finalizeTotals, priceCart, CartPricingError } from '@/lib/orders';
import { checkoutSchema } from '@/lib/validation';
import { getSettings } from '@/lib/settings';
import { sendEmail, sendWhatsAppNotification } from '@/lib/integrations';
import { newOrderAdminEmail, orderConfirmationEmail } from '@/lib/email-templates';
import { scheduleOrderSync } from '@/lib/supabase-sync';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const parsed = checkoutSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return fail('Please check your order details.', 400, parsed.error.flatten());
  const body = parsed.data;
  const settings = await getSettings();

  if (!settings.payment_methods[body.paymentMethod]) {
    return fail('This payment method is not currently enabled. Please choose another one.', 400);
  }
  if (body.paymentMethod === 'card') {
    return fail('Card payments require a configured payment gateway before they can be used.', 400);
  }
  if (body.orderType === 'pickup' && !settings.pickup_enabled) {
    return fail('Pickup is not currently available.', 400);
  }
  if (body.orderType === 'pickup' && settings.scheduled_pickup_enabled && !body.pickupAt) {
    return fail('Please choose a pickup time.', 400);
  }

  const db = getDb();
  const existing = await db
    .prepare('SELECT order_number, id FROM orders WHERE idempotency_key = ?')
    .get<{ order_number: string; id: number }>(body.idempotencyKey);
  if (existing) return ok(existing, 200);

  let priced;
  try {
    const base = await priceCart(body.items);
    priced = await finalizeTotals(base, {
      orderType: body.orderType,
      city: body.address.city,
      area: body.address.area,
      couponCode: body.couponCode,
    });
  } catch (error) {
    if (error instanceof CartPricingError) return fail(error.message, 400);
    throw error;
  }

  const session = await readSession();
  const orderNumber = generateOrderNumber();
  const paymentStatus = ['bank_transfer', 'easypaisa', 'jazzcash'].includes(body.paymentMethod)
    ? 'awaiting_verification'
    : 'pending';
  const address = body.orderType === 'delivery'
    ? JSON.stringify({
        city: body.address.city,
        area: body.address.area,
        street: body.address.street,
        house: body.address.house,
        instructions: body.address.instructions || '',
      })
    : null;

  const customLines = priced.lines.filter((line) => line.customLabel || line.spiceLevel);
  const isCustom = customLines.length > 0 ? 1 : 0;
  const customSummary = isCustom
    ? JSON.stringify(customLines.map((line) => ({
        name: line.name,
        size: line.sizeName,
        options: line.options,
        spice: line.spiceLevel,
        instructions: line.instructions,
      })))
    : null;

  let orderId = 0;
  try {
    const db = getDb();
    orderId = await db.transaction(async () => {
      const result = await db
        .prepare(
          `INSERT INTO orders (
             order_number, user_id, guest_name, guest_email, phone, order_type, status,
             payment_method, payment_status, subtotal, discount, delivery_fee, tax, total,
             currency, address_json, city, area, street, house, delivery_instructions,
             is_custom, custom_summary, pickup_at, notes, coupon_code, idempotency_key
           ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(
          orderNumber,
          session?.sub ?? null,
          body.customer.name,
          body.customer.email || null,
          body.customer.phone,
          body.orderType,
          'order_received',
          body.paymentMethod,
          paymentStatus,
          priced.subtotal,
          priced.discount,
          priced.deliveryFee,
          priced.tax,
          priced.total,
          settings.currency,
          address,
          body.orderType === 'delivery' ? body.address.city : null,
          body.orderType === 'delivery' ? body.address.area : null,
          body.orderType === 'delivery' ? body.address.street : null,
          body.orderType === 'delivery' ? body.address.house : null,
          body.orderType === 'delivery' ? body.address.instructions || null : null,
          isCustom,
          customSummary,
          body.pickupAt || null,
          body.notes || null,
          priced.couponCode || null,
          body.idempotencyKey,
        );
      const newOrderId = Number(result.lastInsertRowid);

      const insertItem = db.prepare(
        `INSERT INTO order_items (
           order_id, product_id, variant_id, name_snapshot, flavor_name, size_name,
           options_json, custom_label, spice_level, instructions, quantity, unit_price, line_total
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      );
      const reduceStock = db.prepare(
        'UPDATE products SET stock_qty = stock_qty - ? WHERE id = ? AND track_inventory = 1',
      );
      for (const line of priced.lines) {
        await insertItem.run(
          newOrderId,
          line.productId,
          line.variantId,
          line.name,
          line.flavorName || null,
          line.sizeName,
          JSON.stringify(line.options),
          line.customLabel,
          line.spiceLevel,
          line.instructions || null,
          line.quantity,
          line.unitPrice,
          line.lineTotal,
        );
        await reduceStock.run(line.quantity, line.productId);
      }

      await db.prepare('INSERT INTO payments (order_id, method, amount, status) VALUES (?, ?, ?, ?)').run(
        newOrderId,
        body.paymentMethod,
        priced.total,
        paymentStatus,
      );
      if (priced.couponCode) {
        await db.prepare('UPDATE coupons SET used_count = used_count + 1 WHERE code = ?').run(priced.couponCode);
      }
      return newOrderId;
    })();
  } catch (error) {
    console.error('Order creation failed:', error);
    return fail('We could not save your order. Please try again.', 500);
  }

  scheduleOrderSync(orderId);

  const trackingUrl = `${(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')}/track?order=${encodeURIComponent(orderNumber)}`;
  const emailInput = {
    orderNumber,
    customerName: body.customer.name,
    email: body.customer.email,
    phone: body.customer.phone,
    orderType: body.orderType,
    paymentMethod: body.paymentMethod,
    paymentStatus,
    currency: settings.currency,
    items: priced.lines.map((line) => ({
      name: line.name,
      quantity: line.quantity,
      sizeName: line.sizeName,
      options: line.options,
      lineTotal: line.lineTotal,
    })),
    subtotal: priced.subtotal,
    discount: priced.discount,
    deliveryFee: priced.deliveryFee,
    tax: priced.tax,
    total: priced.total,
    trackingUrl,
  };

  void sendEmail({ to: body.customer.email, ...orderConfirmationEmail(emailInput) });
  if (settings.contact_email) {
    void sendEmail({ to: settings.contact_email, ...newOrderAdminEmail(emailInput) });
  }
  void sendWhatsAppNotification(`New order ${orderNumber} from ${body.customer.name}. Total ${priced.total} ${settings.currency}. ${body.orderType}.`);

  return ok({ orderId, orderNumber, total: priced.total, status: 'order_received', paymentStatus }, 201);
}

export async function GET(request: NextRequest) {
  const auth = await requireAdmin();
  if (!isAdminResult(auth)) return auth.response;
  const status = request.nextUrl.searchParams.get('status');
  const search = request.nextUrl.searchParams.get('q');
  const rows = await getDb()
    .prepare(
      `SELECT * FROM orders
       WHERE (? IS NULL OR status = ?) AND (? IS NULL OR order_number LIKE ? OR guest_name LIKE ? OR phone LIKE ?)
       ORDER BY created_at DESC, id DESC LIMIT 300`,
    )
    .all(status || null, status || null, search || null, `%${search || ''}%`, `%${search || ''}%`, `%${search || ''}%`);
  return ok(rows);
}
