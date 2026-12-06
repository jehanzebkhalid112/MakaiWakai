/**
 * Server-side Supabase REST client.
 *
 * Locally the site runs on SQLite and this module mirrors data into Supabase.
 * On Vercel, Supabase Postgres is the runtime database (see lib/db.ts), so the
 * mirror is disabled and nothing is copied twice.
 *
 * supabase/schema.sql creates the tables and the mw_* RPC helpers below.
 */

import { usePostgres } from './db';

export interface SupabaseConfig {
  url: string;
  secretKey: string;
}

export function getSupabaseConfig(): SupabaseConfig | null {
  const url = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '');
  const secretKey = process.env.SUPABASE_SECRET_KEY || '';
  if (!url || !secretKey) return null;
  return { url, secretKey };
}

export function isSupabaseEnabled(): boolean {
  // When Supabase IS the runtime database there is nothing to mirror.
  if (usePostgres()) return false;
  return getSupabaseConfig() !== null;
}

export async function rpc<T>(name: string, args: Record<string, unknown> = {}): Promise<T> {
  const config = getSupabaseConfig();
  if (!config) throw new Error('SUPABASE_URL and SUPABASE_SECRET_KEY are not set.');

  const response = await fetch(`${config.url}/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: {
      apikey: config.secretKey,
      Authorization: `Bearer ${config.secretKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(args),
    cache: 'no-store',
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Supabase RPC "${name}" failed (${response.status}): ${detail.slice(0, 500)}`);
  }

  return (await response.json()) as T;
}

/** Escape a JS value into a SQL literal. Input is zod-validated or comes from the database. */
export function sqlLiteral(value: unknown): string {
  if (value === null || value === undefined) return 'NULL';
  if (typeof value === 'bigint') return value.toString();
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : 'NULL';
  if (typeof value === 'boolean') return value ? '1' : '0';
  if (value instanceof Date) return `'${value.toISOString().replace(/'/g, "''")}'`;
  const text = String(value).replace(/\0/g, '').replace(/'/g, "''");
  return `'${text}'`;
}

/** Translate the SQLite-only expressions used by this codebase into Postgres. */
export function toPostgresSql(rawSql: string): string {
  return rawSql
    .replace(/\bdatetime\(\s*'now'\s*\)/gi, "to_char(now(), 'YYYY-MM-DD HH24:MI:SS')")
    .replace(/\bstrftime\(\s*'%Y-%m'\s*,\s*'now'\s*\)/gi, "to_char(now(), 'YYYY-MM')")
    .replace(/\bstrftime\(\s*'%Y-%m'\s*,\s*(\w+)\s*\)/gi, "to_char($1::timestamp, 'YYYY-MM')")
    .replace(/\bjulianday\(\s*'now'\s*\)/gi, 'extract(epoch from now())')
    .replace(/\bjulianday\(\s*(\w+)\s*\)/gi, 'extract(epoch from ($1::timestamp))')
    .replace(/\bdate\(\s*'now'\s*\)/gi, 'current_date')
    .replace(/\bdate\(\s*(\w+)\s*\)/gi, '($1::date)')
    .replace(/\bIFNULL\(/gi, 'COALESCE(');
}

export function cleanSql(sql: string): string {
  return toPostgresSql(sql).trim().replace(/;+\s*$/, '');
}

export async function selectRows<T>(query: string): Promise<T[]> {
  return rpc<T[]>('mw_exec_select', { query });
}

export async function execBatch(statements: string[]): Promise<void> {
  const useful = statements.map((s) => cleanSql(s)).filter(Boolean);
  if (useful.length === 0) return;
  await rpc('mw_exec_batch', { queries: useful });
}

export async function supabaseCount(table: string): Promise<number> {
  const rows = await selectRows<{ count: number | string }>(`SELECT COUNT(*)::int AS count FROM ${table}`);
  return Number(rows[0]?.count ?? 0);
}
