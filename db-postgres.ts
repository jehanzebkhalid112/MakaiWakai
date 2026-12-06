/**
 * Postgres-backed implementation of the DbLike interface used on Vercel.
 *
 * Local development keeps using SQLite (see lib/db.ts). Serverless functions
 * cannot write to the deployment filesystem, so production reads/writes go
 * straight to Supabase over the session pooler connection string.
 */

import { AsyncLocalStorage } from 'node:async_hooks';
import { Pool, type PoolClient } from 'pg';
import { toBusinessTimestamp } from './dates';
import type { DbLike, DbRunResult, DbStatement } from './db';

const clientContext = new AsyncLocalStorage<PoolClient>();

let pool: Pool | null = null;

function getPool(): Pool {
  if (!pool) {
    const connectionString = process.env.SUPABASE_DB_URL || process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error(
        'SUPABASE_DB_URL is missing. Add the Supabase session pooler connection string to Vercel environment variables.',
      );
    }
    pool = new Pool({
      connectionString,
      ssl: { rejectUnauthorized: false },
      max: 5,
      connectionTimeoutMillis: 15000,
      idleTimeoutMillis: 30000,
    });
  }
  return pool;
}

const ISO_WITH_TIMEZONE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})$/;
const PKT_WALL_CLOCK = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/;

/** Supabase stores PKT wall-clock text; the rest of the app expects UTC values. */
function encodeParam(value: unknown): unknown {
  return typeof value === 'string' && ISO_WITH_TIMEZONE.test(value)
    ? toBusinessTimestamp(value) || value
    : value;
}

function decodeRow<T>(row: T): T {
  if (!row || typeof row !== 'object') return row;
  const record = row as Record<string, unknown>;
  for (const [key, value] of Object.entries(record)) {
    if (typeof value === 'string' && PKT_WALL_CLOCK.test(value)) {
      const utc = new Date(`${value.replace(' ', 'T')}Z`);
      utc.setUTCHours(utc.getUTCHours() - 5);
      record[key] = utc.toISOString();
    }
  }
  return row;
}

/** Tables whose rows have an integer `id` primary key. */
const ID_TABLES = new Set([
  'users', 'addresses', 'categories', 'flavors', 'products', 'product_variants',
  'option_groups', 'option_values', 'favorites', 'password_reset_tokens',
  'coupons', 'delivery_zones', 'orders', 'order_items', 'payments', 'reviews',
  'contact_messages', 'newsletter_subscribers', 'faqs',
]);

/**
 * Translate the few SQLite-specific expressions used by the app into Postgres.
 * Timestamps in Supabase are stored as PKT wall-clock text, so "now" is
 * rendered with the same +5 hour offset used by the mirror.
 */
function translateSql(raw: string): string {
  return raw
    .replace(
      /julianday\(\s*(\w+)\s*\)\s*(<=|>=|<|>|=)\s*julianday\(\s*'now'\s*\)/gi,
      (_match, column: string, op: string) =>
        `${column} ${op} to_char(now() + interval '5 hours', 'YYYY-MM-DD HH24:MI:SS')`,
    )
    .replace(
      /julianday\(\s*'now'\s*\)\s*(<=|>=|<|>|=)\s*julianday\(\s*(\w+)\s*\)/gi,
      (_match, op: string, column: string) =>
        `to_char(now() + interval '5 hours', 'YYYY-MM-DD HH24:MI:SS') ${op} ${column}`,
    )
    .replace(/datetime\(\s*'now'\s*\)/gi, "to_char(now() + interval '5 hours', 'YYYY-MM-DD HH24:MI:SS')")
    .replace(
      /date\(\s*(\w+)\s*,\s*'\+5 hours'\s*\)/gi,
      (_match, column: string) => `(${column}::date)`,
    )
    .replace(
      /strftime\(\s*'%Y-%m'\s*,\s*(\w+)\s*,\s*'\+5 hours'\s*\)/gi,
      (_match, column: string) => `to_char(${column}::timestamp, 'YYYY-MM')`,
    )
    .replace(/strftime\(\s*'%Y-%m'\s*,\s*'now'\s*\)/gi, "to_char(now(), 'YYYY-MM')")
    .replace(/\bIFNULL\(/gi, 'COALESCE(');
}

/** Replace SQLite `?` placeholders with Postgres `$n`, ignoring quoted text. */
function placeholdersToPostgres(sql: string, params: unknown[]): string {
  let out = '';
  let quote: "'" | '"' | null = null;
  let index = 0;

  for (let i = 0; i < sql.length; i += 1) {
    const char = sql[i];

    if (quote) {
      out += char;
      if (char === quote) {
        if (sql[i + 1] === quote) {
          out += sql[i + 1];
          i += 1;
        } else {
          quote = null;
        }
      }
      continue;
    }

    if (char === "'" || char === '"') {
      quote = char;
      out += char;
      continue;
    }

    if (char === '-' && sql[i + 1] === '-') {
      const end = sql.indexOf('\n', i);
      if (end === -1) {
        out += sql.slice(i);
        break;
      }
      out += sql.slice(i, end + 1);
      i = end;
      continue;
    }

    if (char === '?') {
      index += 1;
      const value = params[index - 1];
      const followedByIsNull = /^\s*IS\s+NULL/i.test(sql.slice(i + 1));
      out += followedByIsNull && value === null ? `$${index}::text` : `$${index}`;
      continue;
    }

    out += char;
  }

  return out;
}

function withReturningId(sql: string): string {
  const trimmed = sql.trim().replace(/;+\s*$/, '');
  const match = trimmed.match(/^INSERT\s+INTO\s+([A-Za-z_][\w.]*)/i);
  const table = match?.[1].split('.').pop()?.replace(/"/g, '');
  if (!table || !ID_TABLES.has(table) || /\bRETURNING\b/i.test(trimmed)) return trimmed;
  return `${trimmed} RETURNING id`;
}

class PostgresStatement implements DbStatement {
  constructor(
    private readonly sql: string,
    private readonly initialParams: unknown[],
  ) {}

  private async execute<T>(extra: unknown[], mode: 'get' | 'all' | 'run'): Promise<T> {
    const params = [...this.initialParams, ...extra].map(encodeParam);
    const sql = withReturningId(translateSql(placeholdersToPostgres(this.sql, params)));
    const runner = clientContext.getStore() ?? getPool();
    const result = await runner.query(sql, params);

    if (mode === 'get') return (result.rows[0] ? decodeRow(result.rows[0]) : undefined) as T;
    if (mode === 'all') return result.rows.map((row) => decodeRow(row)) as T;
    return {
      changes: result.rowCount ?? 0,
      lastInsertRowid: result.rows[0]?.id ?? 0,
    } as T;
  }

  get<T = unknown>(...params: unknown[]): T | undefined | Promise<T | undefined> {
    return this.execute<T | undefined>(params, 'get');
  }

  all<T = unknown>(...params: unknown[]): T[] | Promise<T[]> {
    return this.execute<T[]>(params, 'all');
  }

  run(...params: unknown[]): DbRunResult | Promise<DbRunResult> {
    return this.execute<DbRunResult>(params, 'run');
  }
}

let instance: DbLike | null = null;

export function getPostgresDb(): DbLike {
  if (!instance) {
    instance = {
      prepare(sql: string, ...params: unknown[]) {
        return new PostgresStatement(sql, params);
      },
      async exec(sql: string) {
        await getPool().query(sql);
      },
      pragma() {
        return [];
      },
      transaction<T>(fn: () => T | Promise<T>) {
        return async () => {
          const client = await getPool().connect();
          try {
            await client.query('BEGIN');
            const result = await clientContext.run(client, () => fn());
            await client.query('COMMIT');
            return result;
          } catch (error) {
            await client.query('ROLLBACK');
            throw error;
          } finally {
            client.release();
          }
        };
      },
    };
  }
  return instance;
}
