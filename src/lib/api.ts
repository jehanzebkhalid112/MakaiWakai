import { NextResponse } from 'next/server';
import { readSession, type SessionPayload } from './auth';

export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ ok: true, data }, { status });
}

export function fail(message: string, status = 400, details?: unknown) {
  return NextResponse.json({ ok: false, message, details }, { status });
}

export async function getSession(): Promise<SessionPayload | null> {
  return readSession();
}

export async function requireUser(): Promise<{ session: SessionPayload } | { response: NextResponse }> {
  const session = await readSession();
  if (!session) return { response: fail('Please log in to continue.', 401) };
  return { session };
}

export async function requireAdmin(): Promise<{ session: SessionPayload } | { response: NextResponse }> {
  const session = await readSession();
  if (!session) return { response: fail('Admin login required.', 401) };
  if (session.role !== 'admin') return { response: fail('You do not have permission to do that.', 403) };
  return { session };
}

export function isAdminResult(result: { session: SessionPayload } | { response: NextResponse }): result is { session: SessionPayload } {
  return 'session' in result;
}

export function parseId(value: string): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}
