import { NextRequest } from 'next/server';
import bcrypt from 'bcryptjs';
import { fail, ok } from '@/lib/api';
import { getDb } from '@/lib/db';
import { setSessionCookie, signSession } from '@/lib/auth';
import { loginSchema } from '@/lib/validation';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const parsed = loginSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return fail('Enter a valid email and password.', 400);

  const user = (await getDb()
    .prepare('SELECT id, name, email, password_hash, role FROM users WHERE email = ?')
    .get(parsed.data.email.toLowerCase())) as { id: number; name: string; email: string; password_hash: string; role: 'customer' | 'admin' } | undefined;

  if (!user || !(await bcrypt.compare(parsed.data.password, user.password_hash))) {
    return fail('Incorrect email or password.', 401);
  }
  if (user.role === 'admin') return fail('Please use the admin login page.', 403);

  const token = await signSession({ sub: user.id, role: user.role, name: user.name, email: user.email });
  await setSessionCookie(token);
  return ok({ id: user.id, name: user.name, email: user.email });
}
