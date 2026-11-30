export async function adminFetch<T = unknown>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(path, { cache: 'no-store', ...options });
  const json = await response.json().catch(() => ({ ok: false, message: 'Unexpected response.' }));
  if (!response.ok) throw new Error(json.message || 'Request failed.');
  return json.data as T;
}

export function jsonHeaders(): HeadersInit {
  return { 'Content-Type': 'application/json' };
}

export { fromUtcDate, toUtcDate } from '@/lib/dates';

export function yesNo(value: unknown): string {
  return value ? 'Yes' : 'No';
}
