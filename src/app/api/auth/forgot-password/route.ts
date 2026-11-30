import crypto from 'node:crypto';
import { NextRequest } from 'next/server';
import { fail, ok } from '@/lib/api';
import { getDb } from '@/lib/db';
import { sendEmail } from '@/lib/integrations';
import { forgotPasswordSchema } from '@/lib/validation';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const parsed = forgotPasswordSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return fail('Enter a valid email address.', 400);

  const db = getDb();
  const user = (await db.prepare('SELECT id, name, email FROM users WHERE email = ?').get(parsed.data.email.toLowerCase())) as
    | { id: number; name: string; email: string }
    | undefined;

  // Always return the same message to avoid revealing which emails are registered.
  if (!user) return ok({ message: 'If an account exists, reset instructions have been prepared.' });

  const token = crypto.randomBytes(24).toString('hex');
  const hash = crypto.createHash('sha256').update(token).digest('hex');
  const expires = new Date(Date.now() + 1000 * 60 * 30).toISOString();
  await db.prepare('INSERT INTO password_reset_tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)').run(user.id, hash, expires);

  const link = `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/reset-password?token=${token}`;
  const emailResult = await sendEmail({
    to: user.email,
    subject: 'Reset your Makai Wakai password',
    text: `Hi ${user.name},\n\nUse this link to reset your password: ${link}\n\nThis link expires in 30 minutes.`,
  });

  if (!emailResult.sent && process.env.NODE_ENV !== 'production') {
    return ok({
      message: 'Email delivery is not configured. Development reset token generated.',
      devToken: token,
      reason: emailResult.reason,
    });
  }
  return ok({ message: 'If an account exists, reset instructions have been prepared.' });
}
