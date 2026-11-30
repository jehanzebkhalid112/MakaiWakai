import type { Metadata } from 'next';
import Link from 'next/link';
import AuthShell from '@/components/auth/AuthShell';
import RegisterForm from '@/components/auth/RegisterForm';

export const metadata: Metadata = { title: 'Create Account' };

export default function RegisterPage() {
  return (
    <AuthShell
      eyebrow="Join the club"
      title="CREATE ACCOUNT"
      description="Save addresses and favorites, and keep all your orders in one place."
      footer={<>Already have an account? <Link href="/login" className="font-bold underline">Log in</Link></>}
    >
      <RegisterForm />
    </AuthShell>
  );
}
