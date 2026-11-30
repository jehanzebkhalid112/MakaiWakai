import { dbPathForDocs, initSchema } from '../src/lib/db';

async function main(): Promise<void> {
  await initSchema();
  console.log(`Database ready at ${dbPathForDocs()}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
