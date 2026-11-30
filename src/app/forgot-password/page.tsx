import type { Metadata } from 'next';
import Link from 'next/link';
import AuthShell from '@/components/auth/AuthShell';
import ForgotPasswordForm from '@/components/auth/ForgotPasswordForm';

export const metadata: Metadata = { title: 'Forgot Password' };

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      eyebrow="Account help"
      title="FORGOT PASSWORD?"
      description="We will prepare a single-use reset link if the email is registered."
      footer={<>Remembered it? <Link href="/login" className="font-bold underline">Back to login</Link></>}
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
