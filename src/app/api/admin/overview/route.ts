import { ok, fail, requireAdmin, isAdminResult } from '@/lib/api';
import { getDb } from '@/lib/db';
import { businessDateKey, businessMonthKey } from '@/lib/dates';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await requireAdmin();
  if (!isAdminResult(auth)) return auth.response;
  const db = getDb();
  const today = businessDateKey();
  const month = businessMonthKey();
  const scalar = async (sql: string, ...params: unknown[]) => ((await db.prepare(sql).get(...params)) as { value: number }).value || 0;

  return ok({
    totalOrders: await scalar('SELECT COUNT(*) AS value FROM orders'),
    todayOrders: await scalar("SELECT COUNT(*) AS value FROM orders WHERE date(created_at, '+5 hours') = ?", today),
    pendingOrders: await scalar("SELECT COUNT(*) AS value FROM orders WHERE status IN ('order_received','confirmed','preparing')"),
    completedOrders: await scalar("SELECT COUNT(*) AS value FROM orders WHERE status = 'delivered'"),
    totalRevenue: await scalar("SELECT COALESCE(SUM(total),0) AS value FROM orders WHERE status != 'cancelled'"),
    monthlyRevenue: await scalar("SELECT COALESCE(SUM(total),0) AS value FROM orders WHERE strftime('%Y-%m', created_at, '+5 hours') = ? AND status != 'cancelled'", month),
    customers: await scalar("SELECT COUNT(*) AS value FROM users WHERE role = 'customer'"),
    newMessages: await scalar("SELECT COUNT(*) AS value FROM contact_messages WHERE status = 'new'"),
    popularProducts: await db.prepare(
      `SELECT p.name, COUNT(oi.id) AS qty, COALESCE(SUM(oi.line_total),0) AS revenue
       FROM order_items oi JOIN products p ON p.id = oi.product_id
       GROUP BY p.id ORDER BY qty DESC LIMIT 5`,
    ).all(),
    recentOrders: await db.prepare('SELECT order_number, guest_name, total, status, created_at FROM orders ORDER BY id DESC LIMIT 6').all(),
    lowStock: await db.prepare('SELECT name, stock_qty FROM products WHERE track_inventory = 1 AND stock_qty <= 5').all(),
  });
}
