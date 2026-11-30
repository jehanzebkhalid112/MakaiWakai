import { NextRequest } from 'next/server';
import { fail, ok } from '@/lib/api';
import { getDb } from '@/lib/db';
import { newsletterSchema } from '@/lib/validation';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const parsed = newsletterSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return fail('Please enter a valid email and accept the privacy consent.', 400);
  await getDb()
    .prepare('INSERT INTO newsletter_subscribers (email, consent) VALUES (?, 1) ON CONFLICT(email) DO UPDATE SET consent = 1, status = \'active\'')
    .run(parsed.data.email.toLowerCase());
  return ok({ message: "You're in the Corn Club!" }, 201);
}
