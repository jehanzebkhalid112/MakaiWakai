import { NextRequest } from 'next/server';
import { fail, ok, requireAdmin, isAdminResult } from '@/lib/api';
import { getDb } from '@/lib/db';
import { isLegalSlug, legalTitle } from '@/lib/legal';
import { z } from '@/lib/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ slug: string }> };

const schema = z.object({ body: z.string().max(20000) });

export async function GET(_request: NextRequest, { params }: Ctx) {
  const { slug } = await params;
  if (!isLegalSlug(slug)) return fail('Unknown policy page.', 404);
  const row = (await getDb().prepare('SELECT slug, title, body, updated_at FROM legal_pages WHERE slug = ?').get(slug)) as
    | { slug: string; title: string; body: string; updated_at: string }
    | undefined;
  return ok(row || { slug, title: legalTitle(slug), body: '', updated_at: null });
}

export async function PATCH(request: NextRequest, { params }: Ctx) {
  const auth = await requireAdmin();
  if (!isAdminResult(auth)) return auth.response;
  const { slug } = await params;
  if (!isLegalSlug(slug)) return fail('Unknown policy page.', 404);
  const parsed = schema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return fail('Invalid policy text.', 400);
  await getDb()
    .prepare(
      `INSERT INTO legal_pages (slug, title, body, updated_at) VALUES (?, ?, ?, datetime('now'))
       ON CONFLICT(slug) DO UPDATE SET body = excluded.body, updated_at = datetime('now')`,
    )
    .run(slug, legalTitle(slug), parsed.data.body);
  return ok({ slug, updated: true });
}
