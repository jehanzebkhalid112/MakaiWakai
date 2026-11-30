import { supabaseTableCounts, syncAllToSupabase } from '../src/lib/supabase-sync';

/** One-off full mirror: local SQLite -> Supabase. The site keeps running on SQLite. */
async function main(): Promise<void> {
  const counts = await syncAllToSupabase();
  const mirrored = Object.entries(counts)
    .filter(([, count]) => count > 0)
    .map(([table, count]) => `${table}: ${count}`)
    .join(', ');
  console.log(`Supabase mirror complete. ${mirrored || 'No rows to mirror.'}`);
  console.log('Supabase counts:', await supabaseTableCounts());
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
