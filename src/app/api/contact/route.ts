import { NextRequest } from 'next/server';
import { fail, ok } from '@/lib/api';
import { getDb } from '@/lib/db';
import { contactSchema } from '@/lib/validation';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const parsed = contactSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return fail('Please check your message.', 400, parsed.error.flatten());
  const c = parsed.data;
  await getDb()
    .prepare('INSERT INTO contact_messages (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)')
    .run(c.name, c.email, c.phone || null, c.subject, c.message);
  return ok({ message: 'Thanks! Your message has been saved and the team can reply from the admin dashboard.' }, 201);
}
