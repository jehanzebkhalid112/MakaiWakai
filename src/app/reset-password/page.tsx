import type { Metadata } from 'next';
import AuthShell from '@/components/auth/AuthShell';
import ResetPasswordForm from '@/components/auth/ResetPasswordForm';

export const metadata: Metadata = { title: 'Reset Password' };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <AuthShell
      eyebrow="Almost done"
      title="NEW PASSWORD"
      description="Use the single-use link from your reset email."
    >
      <ResetPasswordForm initialToken={token || ''} />
    </AuthShell>
  );
}
