import fs from 'node:fs';
import path from 'node:path';
import { Client } from 'pg';

/**
 * Applies supabase/schema.sql directly to Postgres over the session pooler.
 * Server-side only — SUPABASE_DB_URL is never exposed to the browser.
 */
async function main(): Promise<void> {
  const connectionString = process.env.SUPABASE_DB_URL;
  if (!connectionString) {
    throw new Error('SUPABASE_DB_URL is not set in .env.local.');
  }

  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 20000,
  });

  await client.connect();
  try {
    const schemaPath = path.join(process.cwd(), 'supabase', 'schema.sql');
    const sql = fs.readFileSync(schemaPath, 'utf8');
    await client.query(sql);
    console.log('Supabase schema applied successfully.');

    const tables = await client.query<{ tablename: string }>(
      `select tablename from pg_tables where schemaname = 'public' order by tablename`,
    );
    console.log(`Tables in public schema (${tables.rowCount}): ${tables.rows.map((row) => row.tablename).join(', ')}`);
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error('Failed to apply Supabase schema.');
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
