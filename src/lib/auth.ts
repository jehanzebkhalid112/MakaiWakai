import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { getDb } from './db';

const SESSION_COOKIE = 'mw_session';
const secret = new TextEncoder().encode(
  process.env.SESSION_SECRET || 'development-only-secret-change-me-before-deploying',
);

export interface SessionPayload {
  sub: number;
  role: 'customer' | 'admin';
  name: string;
  email: string;
}

export async function signSession(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload, sub: String(payload.sub) })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secret);
}

export async function readSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret);
    if (!payload.sub || (payload.role !== 'customer' && payload.role !== 'admin')) return null;
    return {
      sub: Number(payload.sub),
      role: payload.role,
      name: String(payload.name ?? ''),
      email: String(payload.email ?? ''),
    };
  } catch {
    return null;
  }
}

export async function setSessionCookie(token: string): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function getUserById(id: number) {
  return getDb()
    .prepare('SELECT id, name, email, phone, role, created_at FROM users WHERE id = ?')
    .get<{ id: number; name: string; email: string; phone: string | null; role: string; created_at: string }>(id);
}
