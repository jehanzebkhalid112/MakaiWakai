/**
 * Supabase mirror. Local SQLite remains the runtime database; this module only
 * copies data into Supabase. Order data (order, items and payment) is pushed
 * whenever an order is created or updated.
 *
 * Supabase REST/RPC access is server-side only — SUPABASE_SECRET_KEY is never
 * sent to the browser.
 */

import { getDb } from './db';
import { toBusinessTimestamp } from './dates';
import { execBatch, isSupabaseEnabled, rpc, sqlLiteral, supabaseCount } from './supabase';

type Row = Record<string, unknown>;

/** SQLite/ISO values that are UTC; mirror them as PKT wall-clock text. */
const UTC_TIME_COLUMNS = new Set([
  'created_at', 'updated_at', 'used_at', 'starts_at', 'expires_at',
]);

function mirrorValue(column: string, value: unknown): unknown {
  if (UTC_TIME_COLUMNS.has(column) && typeof value === 'string' && value.trim()) {
    return toBusinessTimestamp(value) || value;
  }
  return value;
}

/** Child tables first, so foreign keys stay valid while replacing rows. */
const DELETE_ORDER = [
  'order_items', 'payments', 'orders', 'favorites', 'password_reset_tokens',
  'reviews', 'addresses', 'option_values', 'option_groups', 'product_variants',
  'products', 'categories', 'flavors', 'users', 'coupons', 'delivery_zones',
  'faqs', 'legal_pages', 'newsletter_subscribers', 'contact_messages', 'settings',
];

/** Parent tables first, so inserted rows always have their references. */
const INSERT_ORDER = [
  'settings', 'users', 'categories', 'flavors', 'products', 'product_variants',
  'option_groups', 'option_values', 'coupons', 'delivery_zones', 'faqs',
  'legal_pages', 'addresses', 'favorites', 'password_reset_tokens', 'reviews',
  'contact_messages', 'newsletter_subscribers', 'orders', 'order_items', 'payments',
];

function insertStatement(table: string, row: Row): string {
  const columns = Object.keys(row);
  const values = columns.map((column) => sqlLiteral(mirrorValue(column, row[column])));
  return `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${values.join(', ')})`;
}

async function rowsFor(table: string): Promise<Row[]> {
  return getDb().prepare(`SELECT * FROM ${table}`).all<Row>();
}

/** Fire-and-forget mirror for a single order. Safe to call from route handlers. */
export function scheduleOrderSync(orderId: number): void {
  if (!isSupabaseEnabled()) return;
  void syncOrderToSupabase(orderId).catch((error) => {
    console.error(`Supabase order sync failed for order ${orderId}:`, error);
  });
}

/**
 * Copies one complete order — customer, location, custom labels, spice,
 * instructions, items and payment — into Supabase. Re-running is safe.
 */
export async function syncOrderToSupabase(orderId: number): Promise<void> {
  if (!isSupabaseEnabled()) return;
  const db = getDb();
  const order = await db.prepare('SELECT * FROM orders WHERE id = ?').get<Row>(orderId);
  if (!order) return;
  const items = await db.prepare('SELECT * FROM order_items WHERE order_id = ?').all<Row>(orderId);
  const payments = await db.prepare('SELECT * FROM payments WHERE order_id = ?').all<Row>(orderId);

  const statements: string[] = [
    `DELETE FROM orders WHERE id = ${orderId} OR idempotency_key = ${sqlLiteral(order.idempotency_key)}`,
    insertStatement('orders', order),
    ...items.map((item) => insertStatement('order_items', item)),
    ...payments.map((payment) => insertStatement('payments', payment)),
  ];
  await execBatch(statements);

  // The order row was replaced above, which cascades away any old notification.
  // Recreate it here so the admin always sees one message for a confirmed order.
  await notifyOrderConfirmed(orderId);
}

/** Writes a "order confirmed" message into Supabase for the admin to see. */
export async function notifyOrderConfirmed(orderId: number): Promise<void> {
  if (!isSupabaseEnabled()) return;
  const order = await getDb()
    .prepare('SELECT order_number, guest_name, phone, total, status FROM orders WHERE id = ?')
    .get<{ order_number: string; guest_name: string; phone: string; total: number; status: string }>(orderId);
  if (!order || order.status !== 'confirmed') return;

  const message =
    `Order ${order.order_number} from ${order.guest_name} (${order.phone}) was confirmed. Total ${order.total} PKR.`;
  const createdAt = toBusinessTimestamp(new Date().toISOString());
  await execBatch([
    `DELETE FROM notifications WHERE order_id = ${orderId} AND type = 'order_confirmed'`,
    `INSERT INTO notifications (order_id, order_number, type, title, message, created_at)
     VALUES (${orderId}, ${sqlLiteral(order.order_number)}, 'order_confirmed',
             ${sqlLiteral('Order confirmed')}, ${sqlLiteral(message)}, ${sqlLiteral(createdAt)})`,
  ]);
}

/** Full one-off mirror of every local table into Supabase. */
export async function syncAllToSupabase(): Promise<Record<string, number>> {
  const counts: Record<string, number> = {};
  const statements: string[] = [];

  for (const table of DELETE_ORDER) statements.push(`DELETE FROM ${table} WHERE 1 = 1`);
  for (const table of INSERT_ORDER) {
    const rows = await rowsFor(table);
    counts[table] = rows.length;
    for (const row of rows) statements.push(insertStatement(table, row));
  }

  await execBatch(statements);
  await rpc('mw_reset_sequences');
  return counts;
}

export async function supabaseTableCounts(): Promise<Record<string, number>> {
  const entries = await Promise.all(
    INSERT_ORDER.map(async (table) => [table, await supabaseCount(table)] as const),
  );
  return Object.fromEntries(entries);
}
