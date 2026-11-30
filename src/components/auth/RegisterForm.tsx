'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { UserPlus } from 'lucide-react';

export default function RegisterForm() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const json = await response.json();
    setLoading(false);
    if (!response.ok) {
      setError(json.message || 'We could not create your account.');
      return;
    }
    router.push('/account');
    router.refresh();
  };

  return (
    <form onSubmit={submit}>
      <h2 className="font-display text-2xl font-bold">Create your account</h2>
      <p className="mt-1 text-sm text-chocolate/60">Optional, but handy for order history and favorites.</p>
      <div className="mt-6 space-y-4">
        <label className="block"><span className="label">Full name</span><input required minLength={2} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="field" autoComplete="name" /></label>
        <label className="block"><span className="label">Email</span><input required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="field" autoComplete="email" /></label>
        <label className="block"><span className="label">Phone (optional)</span><input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className="field" autoComplete="tel" /></label>
        <label className="block"><span className="label">Password</span><input required minLength={8} type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className="field" autoComplete="new-password" /></label>
        <p className="text-xs text-chocolate/55">Use at least 8 characters.</p>
      </div>
      {error && <p className="mt-4 rounded-xl border-2 border-flame bg-white p-3 text-sm font-semibold text-flame">{error}</p>}
      <button type="submit" disabled={loading} className="btn-primary mt-6 w-full justify-center disabled:opacity-50"><UserPlus size={17} /> {loading ? 'Creating...' : 'Create account'}</button>
    </form>
  );
}
