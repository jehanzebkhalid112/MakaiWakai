'use client';

import { useState } from 'react';
import { CheckCircle2, Mail } from 'lucide-react';
import { useToast } from '@/context/ToastContext';

export default function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const { notify } = useToast();

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setSuccess(false);
    const response = await fetch('/api/newsletter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, consent }),
    });
    const json = await response.json();
    setLoading(false);
    if (!response.ok) {
      notify(json.message || 'Please check your email and consent.', 'error');
      return;
    }
    setSuccess(true);
    setEmail('');
    setConsent(false);
    notify(json.data.message);
  };

  return (
    <section id="newsletter" className="bg-softwhite py-20">
      <div className="section-shell">
        <div className="relative mx-auto max-w-4xl overflow-hidden rounded-[3rem] border-[3px] border-chocolate bg-sunshine p-8 text-center shadow-sticker sm:p-12">
          <span className="text-5xl">🌽</span>
          <h2 className="mt-3 font-display text-4xl font-bold sm:text-5xl">JOIN THE CORN CLUB!</h2>
          <p className="mx-auto mt-3 max-w-xl text-chocolate/75">
            Get delicious updates, special deals, and exciting new flavor announcements.
          </p>

          {success ? (
            <div className="mx-auto mt-6 flex max-w-lg items-center justify-center gap-2 rounded-2xl border-[3px] border-chocolate bg-softwhite p-4 font-display font-bold">
              <CheckCircle2 className="text-emerald-600" /> You&apos;re in! Watch your inbox.
            </div>
          ) : (
            <form onSubmit={submit} className="mx-auto mt-7 max-w-xl text-left">
              <label className="sr-only" htmlFor="newsletter-email">Email address</label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative flex-1">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-chocolate/40" size={18} />
                  <input
                    id="newsletter-email"
                    type="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    className="field pl-11"
                  />
                </div>
                <button type="submit" disabled={!consent || loading} className="btn-brown justify-center disabled:opacity-40">
                  {loading ? 'Joining...' : 'Subscribe'}
                </button>
              </div>
              <label className="mt-3 flex items-start gap-2 text-xs text-chocolate/70">
                <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-0.5 h-4 w-4 accent-[#401A0A]" />
                <span>I agree to receive email updates from Makai Wakai. See the <a href="/legal/privacy" className="underline">Privacy Policy</a>.</span>
              </label>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
