import { NextRequest } from 'next/server';
import { fail, ok, parseId, requireAdmin, isAdminResult } from '@/lib/api';
import { getDb } from '@/lib/db';
import { faqSchema } from '@/lib/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Faq = { id: number; question: string; answer: string; category: string; sort_order: number; is_published: number };

export async function GET(request: NextRequest) {
  const includeHidden = request.nextUrl.searchParams.get('all') === 'true';
  if (includeHidden) {
    const auth = await requireAdmin();
    if (!isAdminResult(auth)) return auth.response;
  }
  const rows = (await getDb()
    .prepare(`SELECT * FROM faqs ${includeHidden ? '' : 'WHERE is_published = 1'} ORDER BY sort_order, id`)
    .all()) as Faq[];
  return ok(rows);
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin();
  if (!isAdminResult(auth)) return auth.response;
  const parsed = faqSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return fail('Please check the FAQ.', 400);
  const f = parsed.data;
  const result = await getDb()
    .prepare('INSERT INTO faqs (question, answer, category, sort_order, is_published) VALUES (?, ?, ?, ?, ?)')
    .run(f.question, f.answer, f.category || 'General', f.sortOrder ?? 0, f.isPublished === false ? 0 : 1);
  return ok({ id: Number(result.lastInsertRowid) }, 201);
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdmin();
  if (!isAdminResult(auth)) return auth.response;
  const body = await request.json().catch(() => ({}));
  const id = parseId(String(body.id ?? ''));
  if (!id) return fail('Invalid FAQ.');
  const parsed = faqSchema.partial().safeParse(body);
  if (!parsed.success) return fail('Please check the FAQ.', 400);
  const f = parsed.data;
  const map: Record<string, string> = {
    question: 'question', answer: 'answer', category: 'category', sortOrder: 'sort_order', isPublished: 'is_published',
  };
  const entries = Object.entries(f).filter(([key]) => key in map);
  if (!entries.length) return fail('Nothing to update.');
  const values = entries.map(([key, value]) => (typeof value === 'boolean' ? (value ? 1 : 0) : value));
  await getDb().prepare(`UPDATE faqs SET ${entries.map(([key]) => `${map[key]} = ?`).join(', ')} WHERE id = ?`).run(...values, id);
  return ok({ updated: id });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdmin();
  if (!isAdminResult(auth)) return auth.response;
  const id = parseId(request.nextUrl.searchParams.get('id') || '');
  if (!id) return fail('Invalid FAQ.');
  await getDb().prepare('DELETE FROM faqs WHERE id = ?').run(id);
  return ok({ deleted: id });
}
