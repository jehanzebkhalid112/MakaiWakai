import type { Metadata } from 'next';
import Link from 'next/link';
import AuthShell from '@/components/auth/AuthShell';
import LoginForm from '@/components/auth/LoginForm';

export const metadata: Metadata = { title: 'Log In' };

export default function LoginPage() {
  return (
    <AuthShell
      eyebrow="Welcome back"
      title="CUSTOMER LOGIN"
      description="Log in to view your orders, addresses and saved favorites."
      footer={<>New here? <Link href="/register" className="font-bold underline">Create an account</Link></>}
    >
      <LoginForm />
    </AuthShell>
  );
}
