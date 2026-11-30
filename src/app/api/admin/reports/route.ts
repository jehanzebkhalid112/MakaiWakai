import { NextRequest } from 'next/server';
import { fail, requireAdmin, isAdminResult } from '@/lib/api';
import { getDb } from '@/lib/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function csvCell(value: unknown): string {
  const text = String(value ?? '');
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export async function GET(request: NextRequest) {
  const auth = await requireAdmin();
  if (!isAdminResult(auth)) return auth.response;
  const type = request.nextUrl.searchParams.get('type') || 'orders';
  const db = getDb();

  let headers: string[] = [];
  let rows: unknown[][] = [];
  if (type === 'orders') {
    headers = ['Order', 'Date', 'Customer', 'Phone', 'Type', 'Status', 'Payment', 'Subtotal', 'Discount', 'Delivery', 'Tax', 'Total'];
    rows = ((await db.prepare('SELECT * FROM orders ORDER BY id DESC').all()) as Record<string, unknown>[]).map((o) => [
      o.order_number, o.created_at, o.guest_name, o.phone, o.order_type, o.status, o.payment_method,
      o.subtotal, o.discount, o.delivery_fee, o.tax, o.total,
    ]);
  } else if (type === 'products') {
    headers = ['Product', 'Flavor', 'Category', 'Price', 'Available', 'Bestseller', 'Stock'];
    rows = ((await db.prepare(
      `SELECT p.name, f.name AS flavor, c.name AS category, p.price_pkr, p.is_available, p.is_bestseller, p.stock_qty
       FROM products p LEFT JOIN flavors f ON f.id = p.flavor_id LEFT JOIN categories c ON c.id = p.category_id ORDER BY p.id`,
    ).all()) as Record<string, unknown>[]).map((p) => [p.name, p.flavor, p.category, p.price_pkr, p.is_available, p.is_bestseller, p.stock_qty]);
  } else if (type === 'customers') {
    headers = ['Name', 'Email', 'Phone', 'Orders', 'Spending'];
    rows = ((await db.prepare(
      `SELECT u.name, u.email, u.phone, COUNT(o.id) AS orders, COALESCE(SUM(o.total),0) AS spending
       FROM users u LEFT JOIN orders o ON o.user_id = u.id WHERE u.role = 'customer' GROUP BY u.id ORDER BY spending DESC`,
    ).all()) as Record<string, unknown>[]).map((c) => [c.name, c.email, c.phone, c.orders, c.spending]);
  } else {
    return fail('Unknown report type.');
  }

  const csv = [headers, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="makai-wakai-${type}.csv"`,
    },
  });
}
