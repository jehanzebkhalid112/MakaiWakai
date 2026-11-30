import { NextRequest } from 'next/server';
import { fail, ok, requireUser, isAdminResult } from '@/lib/api';
import { getDb } from '@/lib/db';
import { reviewSchema } from '@/lib/validation';
import { getUserById } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Review = {
  id: number; product_id: number; display_name: string; avatar_url: string | null; rating: number;
  title: string | null; body: string; admin_reply: string | null; created_at: string;
};

export async function GET(request: NextRequest) {
  const productId = request.nextUrl.searchParams.get('productId');
  const rows = (productId
    ? await getDb().prepare("SELECT * FROM reviews WHERE status = 'approved' AND product_id = ? ORDER BY created_at DESC").all(Number(productId))
    : await getDb().prepare("SELECT * FROM reviews WHERE status = 'approved' ORDER BY created_at DESC LIMIT 30").all()) as Review[];
  return ok(rows);
}

export async function POST(request: NextRequest) {
  const auth = await requireUser();
  if (!isAdminResult(auth)) return fail('Please log in to review a purchase.', 401);
  const parsed = reviewSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return fail('Please check your review.', 400);

  const db = getDb();
  const purchased = await db
    .prepare(
      `SELECT 1 FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       WHERE o.user_id = ? AND oi.product_id = ? AND o.status = 'delivered' LIMIT 1`,
    )
    .get(auth.session.sub, parsed.data.productId);
  if (!purchased) return fail('Only verified customers who received this product can review it.', 403);

  const profile = await getUserById(auth.session.sub);
  const existing = await db
    .prepare('SELECT id FROM reviews WHERE user_id = ? AND product_id = ?')
    .get(auth.session.sub, parsed.data.productId);
  if (existing) return fail('You have already reviewed this product.', 409);

  await db.prepare(
    `INSERT INTO reviews (product_id, user_id, display_name, rating, title, body, status)
     VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
  ).run(
    parsed.data.productId,
    auth.session.sub,
    profile?.name || auth.session.name,
    parsed.data.rating,
    parsed.data.title || null,
    parsed.data.body,
  );
  return ok({ message: 'Thanks! Your review was submitted for approval.' }, 201);
}
