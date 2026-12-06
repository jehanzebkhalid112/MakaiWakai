import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { NextRequest } from 'next/server';
import { fail, ok } from '@/lib/api';
import { getDb } from '@/lib/db';
import { resetPasswordSchema } from '@/lib/validation';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const parsed = resetPasswordSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return fail('Invalid reset request.', 400);

  const hash = crypto.createHash('sha256').update(parsed.data.token).digest('hex');
  const row = await getDb()
    .prepare('SELECT id, user_id, expires_at, used_at FROM password_reset_tokens WHERE token_hash = ?')
    .get<{ id: number; user_id: number; expires_at: string; used_at: string | null }>(hash);

  if (!row || row.used_at || new Date(row.expires_at).getTime() < Date.now()) {
    return fail('This reset link is invalid or has expired.', 400);
  }

  const newHash = await bcrypt.hash(parsed.data.password, 12);
  const db = getDb();
  await db.transaction(async () => {
    await db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(newHash, row.user_id);
    await db.prepare("UPDATE password_reset_tokens SET used_at = datetime('now') WHERE id = ?").run(row.id);
  })();

  return ok({ message: 'Password updated. You can now log in.' });
}
