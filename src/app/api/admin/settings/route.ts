import { ok, fail, requireAdmin, isAdminResult } from '@/lib/api';
import { getSettings } from '@/lib/settings';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await requireAdmin();
  if (!isAdminResult(auth)) return auth.response;
  return ok(await getSettings());
}
