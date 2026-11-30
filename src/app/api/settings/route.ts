import { NextRequest } from 'next/server';
import { fail, ok, requireAdmin, isAdminResult } from '@/lib/api';
import { getSettings, publicSettings, setSetting } from '@/lib/settings';
import { DEFAULT_SETTINGS } from '@/lib/default-settings';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  return ok(await publicSettings());
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdmin();
  if (!isAdminResult(auth)) return auth.response;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return fail('Invalid JSON body.');
  }

  const allowed = Object.keys(DEFAULT_SETTINGS);
  const updates: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(body)) {
    if (allowed.includes(key)) updates[key] = value;
  }
  if (Object.keys(updates).length === 0) return fail('No valid settings were provided.');

  for (const [key, value] of Object.entries(updates)) {
    await setSetting(key, value);
  }
  return ok(await getSettings());
}
