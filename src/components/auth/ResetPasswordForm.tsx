'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { KeyRound } from 'lucide-react';

export default function ResetPasswordForm({ initialToken = '' }) {
  const router = useRouter();
  const [token, setToken] = useState(initialToken);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    const response = await fetch('/api/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, password }),
    });
    const json = await response.json();
    setLoading(false);
    if (!response.ok) {
      setError(json.message || 'We could not reset your password.');
      return;
    }
    setSuccess(true);
    setTimeout(() => {
      router.push('/login');
      router.refresh();
    }, 1200);
  };

  if (success) {
    return <div className="rounded-2xl border-[3px] border-chocolate bg-sunshine p-6 text-center font-display text-xl font-bold">Password updated. Taking you to login...</div>;
  }

  return (
    <form onSubmit={submit}>
      <h2 className="font-display text-2xl font-bold">Choose a new password</h2>
      <p className="mt-1 text-sm text-chocolate/60">Reset links expire after 30 minutes and can be used once.</p>
      <div className="mt-6 space-y-4">
        <label className="block"><span className="label">Reset token</span><input required value={token} onChange={(event) => setToken(event.target.value)} className="field" /></label>
        <label className="block"><span className="label">New password</span><input required minLength={8} type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="field" autoComplete="new-password" /></label>
      </div>
      {error && <p className="mt-4 rounded-xl border-2 border-flame bg-white p-3 text-sm font-semibold text-flame">{error}</p>}
      <button type="submit" disabled={loading} className="btn-primary mt-6 w-full justify-center disabled:opacity-50"><KeyRound size={17} /> {loading ? 'Updating...' : 'Update password'}</button>
      <p className="mt-4 text-center text-xs"><Link href="/login" className="font-bold underline">Back to login</Link></p>
    </form>
  );
}
