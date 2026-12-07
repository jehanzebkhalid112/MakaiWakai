/**
 * Database entry point.
 *
 * - Local development: SQLite at `data/makai-wakai.db` (see getDb below).
 * - Vercel / serverless: Supabase Postgres via `lib/db-postgres.ts`.
 *
 * The SQLite filesystem code is never reached in a serverless runtime, so a
 * read-only deployment can never try to create `/var/task/data`.
 */

import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { getPostgresDb } from './db-postgres';

export interface DbRunResult {
  changes: number;
  lastInsertRowid: number | bigint;
}

/**
 * Statements may run synchronously (local SQLite) or asynchronously (Supabase
 * Postgres on Vercel). Callers should `await` every statement result so both
 * runtime modes behave identically.
 */
export interface DbStatement {
  get<T = unknown>(...params: unknown[]): T | undefined | Promise<T | undefined>;
  all<T = unknown>(...params: unknown[]): T[] | Promise<T[]>;
  run(...params: unknown[]): DbRunResult | Promise<DbRunResult>;
}

export interface DbLike {
  prepare(sql: string, ...params: unknown[]): DbStatement;
  exec(sql: string): void | Promise<void>;
  pragma(sql: string): unknown | Promise<unknown>;
  transaction<T>(fn: () => T | Promise<T>): () => T | Promise<T>;
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%d %H:%M:%S','now'))
);

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer','admin')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%d %H:%M:%S','now'))
);

CREATE TABLE IF NOT EXISTS addresses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  label TEXT DEFAULT 'Home',
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  address_line1 TEXT NOT NULL,
  address_line2 TEXT,
  city TEXT NOT NULL,
  area TEXT,
  postal_code TEXT,
  is_default INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%d %H:%M:%S','now'))
);

CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  image TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS flavors (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  tagline TEXT,
  description TEXT,
  mood_key TEXT NOT NULL,
  colors_json TEXT NOT NULL DEFAULT '{}',
  image TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  flavor_id INTEGER REFERENCES flavors(id) ON DELETE SET NULL,
  category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  short_description TEXT,
  description TEXT,
  image TEXT,
  gallery_json TEXT NOT NULL DEFAULT '[]',
  price_pkr REAL,
  compare_at_pkr REAL,
  is_available INTEGER NOT NULL DEFAULT 1,
  is_bestseller INTEGER NOT NULL DEFAULT 0,
  track_inventory INTEGER NOT NULL DEFAULT 0,
  stock_qty INTEGER NOT NULL DEFAULT 0,
  spice_level TEXT,
  ingredients TEXT,
  allergens TEXT,
  nutrition TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%d %H:%M:%S','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%d %H:%M:%S','now'))
);

CREATE TABLE IF NOT EXISTS product_variants (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  price_delta_pkr REAL NOT NULL DEFAULT 0,
  sku TEXT,
  is_available INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS option_groups (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  is_required INTEGER NOT NULL DEFAULT 0,
  max_selections INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS option_values (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  group_id INTEGER NOT NULL REFERENCES option_groups(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  price_delta_pkr REAL NOT NULL DEFAULT 0,
  is_available INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS favorites (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%d %H:%M:%S','now')),
  UNIQUE (user_id, product_id)
);

CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  used_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%d %H:%M:%S','now'))
);

CREATE TABLE IF NOT EXISTS coupons (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  description TEXT,
  type TEXT NOT NULL CHECK (type IN ('percent','fixed')),
  value REAL NOT NULL,
  min_order REAL NOT NULL DEFAULT 0,
  usage_limit INTEGER,
  used_count INTEGER NOT NULL DEFAULT 0,
  starts_at TEXT,
  expires_at TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%d %H:%M:%S','now'))
);

CREATE TABLE IF NOT EXISTS delivery_zones (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  city TEXT,
  area_pattern TEXT,
  fee_pkr REAL NOT NULL DEFAULT 0,
  min_order_pkr REAL NOT NULL DEFAULT 0,
  estimated_minutes INTEGER,
  is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_number TEXT NOT NULL UNIQUE,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  guest_name TEXT NOT NULL,
  guest_email TEXT,
  phone TEXT NOT NULL,
  order_type TEXT NOT NULL CHECK (order_type IN ('delivery','pickup')),
  status TEXT NOT NULL DEFAULT 'order_received',
  payment_method TEXT NOT NULL,
  payment_status TEXT NOT NULL DEFAULT 'pending',
  subtotal REAL NOT NULL DEFAULT 0,
  discount REAL NOT NULL DEFAULT 0,
  delivery_fee REAL NOT NULL DEFAULT 0,
  tax REAL NOT NULL DEFAULT 0,
  total REAL NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'PKR',
  address_json TEXT,
  city TEXT,
  area TEXT,
  street TEXT,
  house TEXT,
  delivery_instructions TEXT,
  is_custom INTEGER NOT NULL DEFAULT 0,
  custom_summary TEXT,
  pickup_at TEXT,
  notes TEXT,
  coupon_code TEXT,
  idempotency_key TEXT UNIQUE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%d %H:%M:%S','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%d %H:%M:%S','now'))
);

CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
  variant_id INTEGER,
  name_snapshot TEXT NOT NULL,
  flavor_name TEXT,
  size_name TEXT,
  options_json TEXT NOT NULL DEFAULT '[]',
  custom_label TEXT,
  spice_level TEXT,
  instructions TEXT,
  quantity INTEGER NOT NULL,
  unit_price REAL NOT NULL,
  line_total REAL NOT NULL
);

CREATE TABLE IF NOT EXISTS payments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  method TEXT NOT NULL,
  amount REAL NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  reference TEXT,
  raw_json TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%d %H:%M:%S','now'))
);

CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  display_name TEXT NOT NULL,
  avatar_url TEXT,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title TEXT,
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  admin_reply TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%d %H:%M:%S','now'))
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%d %H:%M:%S','now'))
);

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  consent INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%d %H:%M:%S','now'))
);

CREATE TABLE IF NOT EXISTS faqs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  category TEXT DEFAULT 'General',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_published INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS legal_pages (
  slug TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%d %H:%M:%S','now'))
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_flavor ON products(flavor_id);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_reviews_product ON reviews(product_id, status);
`;

class SqliteStatement implements DbStatement {
  constructor(
    private readonly statement: Database.Statement,
    private readonly initialParams: unknown[],
  ) {}

  private params(extra: unknown[]): unknown[] {
    return [...this.initialParams, ...extra];
  }

  get<T = unknown>(...params: unknown[]): T | undefined {
    return this.statement.get(...this.params(params)) as T | undefined;
  }

  all<T = unknown>(...params: unknown[]): T[] {
    return this.statement.all(...this.params(params)) as T[];
  }

  run(...params: unknown[]): DbRunResult {
    return this.statement.run(...this.params(params));
  }
}

let instance: DbLike | null = null;

/**
 * Detect a read-only serverless filesystem. Vercel exposes several of these
 * variables; the `/var/task` working directory is the final safety net so a
 * deployment can never fall through to the SQLite filesystem branch.
 */
export function isServerlessRuntime(): boolean {
  if (
    process.env.VERCEL ||
    process.env.VERCEL_ENV ||
    process.env.VERCEL_URL ||
    process.env.NOW_REGION ||
    process.env.AWS_LAMBDA_FUNCTION_NAME
  ) {
    return true;
  }
  const cwd = process.cwd();
  return cwd === '/var/task' || cwd.startsWith('/var/task/');
}

/** Whether database access must go through Supabase Postgres. */
export function usePostgres(): boolean {
  const mode = (process.env.MW_RUNTIME_DB || '').toLowerCase();
  if (mode === 'sqlite') return false;
  if (mode === 'postgres') return true;
  return isServerlessRuntime();
}

export function getDb(): DbLike {
  if (isServerlessRuntime() && !usePostgres()) {
    throw new Error(
      'SQLite cannot run on a serverless deployment. Remove MW_RUNTIME_DB=sqlite and configure SUPABASE_DB_URL.',
    );
  }
  if (usePostgres()) return getPostgresDb();
  if (!instance) {
    // Defense in depth: never touch the filesystem in a serverless runtime.
    if (isServerlessRuntime()) {
      throw new Error('Refusing to create a SQLite database on a serverless filesystem.');
    }
    const directory = path.join(process.cwd(), 'data');
    fs.mkdirSync(directory, { recursive: true });
    const sqlite = new Database(path.join(directory, 'makai-wakai.db'));
    sqlite.pragma('journal_mode = WAL');
    sqlite.pragma('foreign_keys = ON');
    instance = {
      prepare(sql: string, ...params: unknown[]) {
        return new SqliteStatement(sqlite.prepare(sql), params);
      },
      exec(sql: string) {
        sqlite.exec(sql);
      },
      pragma(sql: string) {
        return sqlite.pragma(sql);
      },
      transaction<T>(fn: () => T | Promise<T>) {
        return async () => {
          sqlite.exec('BEGIN');
          try {
            const result = await fn();
            sqlite.exec('COMMIT');
            return result;
          } catch (error) {
            sqlite.exec('ROLLBACK');
            throw error;
          }
        };
      },
    };
  }
  return instance;
}

export async function initSchema(): Promise<void> {
  if (isServerlessRuntime() || usePostgres()) {
    throw new Error(
      'Schema setup is a local SQLite task. Apply supabase/schema.sql in the Supabase dashboard instead.',
    );
  }
  await getDb().exec(SCHEMA);
}

export function dbPathForDocs(): string {
  return path.join(process.cwd(), 'data', 'makai-wakai.db');
}
