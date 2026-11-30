'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Mail } from 'lucide-react';

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [devToken, setDevToken] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setMessage('');
    setDevToken('');
    const response = await fetch('/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const json = await response.json();
    setLoading(false);
    if (!response.ok) {
      setMessage(json.message || 'We could not prepare a reset link.');
      return;
    }
    setMessage(json.data.message);
    setDevToken(json.data.devToken || '');
    setReason(json.data.reason || '');
  };

  return (
    <form onSubmit={submit}>
      <h2 className="font-display text-2xl font-bold">Reset your password</h2>
      <p className="mt-1 text-sm text-chocolate/60">We only create a reset link for registered accounts. Email delivery works when SMTP is configured.</p>
      <label className="mt-6 block"><span className="label">Email</span><input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="field" /></label>
      {message && <p className="mt-4 rounded-xl border-2 border-chocolate/20 bg-cream p-3 text-sm font-semibold">{message}</p>}
      {reason && <p className="mt-2 text-xs text-chocolate/55">Reason: {reason}</p>}
      {devToken && (
        <div className="mt-4 rounded-2xl border-2 border-flame bg-white p-4 text-xs">
          <p className="font-bold text-flame">Development-only reset token</p>
          <p className="mt-1 break-all">{devToken}</p>
          <Link href={`/reset-password?token=${encodeURIComponent(devToken)}`} className="mt-2 inline-block font-bold underline">Open reset page</Link>
        </div>
      )}
      <button type="submit" disabled={loading} className="btn-primary mt-6 w-full justify-center disabled:opacity-50"><Mail size={17} /> {loading ? 'Preparing...' : 'Prepare reset link'}</button>
    </form>
  );
}
