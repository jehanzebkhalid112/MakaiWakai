import { NextRequest } from 'next/server';
import bcrypt from 'bcryptjs';
import { fail, ok } from '@/lib/api';
import { getDb } from '@/lib/db';
import { setSessionCookie, signSession } from '@/lib/auth';
import { registerSchema } from '@/lib/validation';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const parsed = registerSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return fail('Please check your details.', 400, parsed.error.flatten());

  const { name, email, phone, password } = parsed.data;
  const db = getDb();
  const exists = await db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase());
  if (exists) return fail('An account with this email already exists.', 409);

  const hash = await bcrypt.hash(password, 12);
  const result = await db
    .prepare('INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, ?)')
    .run(name, email.toLowerCase(), phone || null, hash, 'customer');
  const id = Number(result.lastInsertRowid);
  const token = await signSession({ sub: id, role: 'customer', name, email: email.toLowerCase() });
  await setSessionCookie(token);
  return ok({ id, name, email: email.toLowerCase() }, 201);
}
