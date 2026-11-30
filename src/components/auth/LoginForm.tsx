'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { LogIn } from 'lucide-react';

export default function LoginForm() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const json = await response.json();
    setLoading(false);
    if (!response.ok) {
      setError(json.message || 'We could not log you in.');
      return;
    }
    router.push('/account');
    router.refresh();
  };

  return (
    <form onSubmit={submit}>
      <h2 className="font-display text-2xl font-bold">Welcome back</h2>
      <p className="mt-1 text-sm text-chocolate/60">Log in to see orders, addresses and favorites.</p>
      <div className="mt-6 space-y-4">
        <label className="block"><span className="label">Email</span><input required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="field" autoComplete="email" /></label>
        <label className="block"><span className="label">Password</span><input required type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className="field" autoComplete="current-password" /></label>
      </div>
      {error && <p className="mt-4 rounded-xl border-2 border-flame bg-white p-3 text-sm font-semibold text-flame">{error}</p>}
      <button type="submit" disabled={loading} className="btn-primary mt-6 w-full justify-center disabled:opacity-50"><LogIn size={17} /> {loading ? 'Logging in...' : 'Log in'}</button>
      <p className="mt-4 text-center text-xs"><Link href="/forgot-password" className="font-bold underline">Forgot your password?</Link></p>
    </form>
  );
}
