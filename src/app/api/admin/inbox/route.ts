import { NextRequest } from 'next/server';
import { ok, fail, parseId, requireAdmin, isAdminResult } from '@/lib/api';
import { getDb } from '@/lib/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await requireAdmin();
  if (!isAdminResult(auth)) return auth.response;
  const db = getDb();
  return ok({
    messages: await db.prepare('SELECT * FROM contact_messages ORDER BY id DESC LIMIT 100').all(),
    subscribers: await db.prepare('SELECT * FROM newsletter_subscribers ORDER BY id DESC LIMIT 100').all(),
  });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdmin();
  if (!isAdminResult(auth)) return auth.response;
  const body = await request.json().catch(() => ({}));
  const id = parseId(String(body.id ?? ''));
  if (!id) return fail('Invalid message.');
  await getDb().prepare("UPDATE contact_messages SET status = ? WHERE id = ?").run(body.status === 'read' ? 'read' : 'new', id);
  return ok({ updated: id });
}
