import { ok } from '@/lib/api';
import { getUserById, readSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await readSession();
  if (!session) return ok(null);
  return ok({ ...session, profile: (await getUserById(session.sub)) ?? null });
}
