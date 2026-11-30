'use client';

import { useState } from 'react';
import { CheckCircle2, Globe, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useSettings } from '@/context/SettingsContext';

export default function ContactForm() {
  const { settings } = useSettings();
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const set = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));
  const whatsapp = settings.whatsapp_number.replace(/[^\d]/g, '');
  const hasDetails = Boolean(settings.contact_phone || settings.contact_email || settings.contact_address || whatsapp);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const json = await response.json();
    setLoading(false);
    if (!response.ok) {
      setError(json.message || 'We could not save your message.');
      return;
    }
    setSent(true);
    setForm({ name: '', email: '', phone: '', subject: '', message: '' });
  };

  return (
    <div className="section-shell grid gap-8 py-12 lg:grid-cols-[1fr_0.8fr]">
      <section className="rounded-[2.5rem] border-[3px] border-chocolate bg-softwhite p-6 shadow-softsticker sm:p-8">
        <h2 className="font-display text-2xl font-bold">Send us a message</h2>
        <p className="mt-1 text-sm text-chocolate/60">Your message is saved in the business inbox. No email is sent unless email delivery is configured.</p>
        {sent ? (
          <div className="mt-6 rounded-2xl border-[3px] border-chocolate bg-sunshine p-6 text-center">
            <CheckCircle2 className="mx-auto text-emerald-700" size={34} />
            <p className="mt-3 font-display text-xl font-bold">Message saved</p>
            <p className="mt-1 text-sm text-chocolate/70">Thanks for reaching out. The team can reply from the admin dashboard.</p>
            <button type="button" onClick={() => setSent(false)} className="btn-outline btn-small mt-4">Send another</button>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 grid gap-4 sm:grid-cols-2">
            <label className="block"><span className="label">Your name *</span><input required value={form.name} onChange={(event) => set('name', event.target.value)} className="field" /></label>
            <label className="block"><span className="label">Email *</span><input required type="email" value={form.email} onChange={(event) => set('email', event.target.value)} className="field" /></label>
            <label className="block"><span className="label">Phone</span><input value={form.phone} onChange={(event) => set('phone', event.target.value)} className="field" /></label>
            <label className="block"><span className="label">Subject *</span><input required minLength={3} value={form.subject} onChange={(event) => set('subject', event.target.value)} className="field" /></label>
            <label className="block sm:col-span-2"><span className="label">Message *</span><textarea required minLength={10} rows={6} value={form.message} onChange={(event) => set('message', event.target.value)} className="field" /></label>
            {error && <p className="sm:col-span-2 rounded-xl border-2 border-flame bg-white p-3 text-sm font-semibold text-flame">{error}</p>}
            <button type="submit" disabled={loading} className="btn-primary sm:col-span-2 justify-center disabled:opacity-50">{loading ? 'Sending...' : 'Send message'}</button>
          </form>
        )}
      </section>

      <aside className="space-y-5">
        <div className="rounded-[2.5rem] border-[3px] border-chocolate bg-sunshine p-6 shadow-sticker">
          <h2 className="font-display text-2xl font-bold">Reach the corn team</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {settings.contact_phone && <li className="flex items-start gap-2"><Phone size={17} className="mt-0.5 shrink-0" /><a href={`tel:${settings.contact_phone}`} className="font-semibold underline">{settings.contact_phone}</a></li>}
            {settings.contact_email && <li className="flex items-start gap-2"><Mail size={17} className="mt-0.5 shrink-0" /><a href={`mailto:${settings.contact_email}`} className="font-semibold underline">{settings.contact_email}</a></li>}
            {settings.contact_address && <li className="flex items-start gap-2"><MapPin size={17} className="mt-0.5 shrink-0" /><span className="font-semibold">{settings.contact_address}</span></li>}
            {whatsapp && <li className="flex items-start gap-2"><MessageCircle size={17} className="mt-0.5 shrink-0" /><a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer" className="font-semibold underline">Chat on WhatsApp</a></li>}
            {settings.google_maps_url && <li className="flex items-start gap-2"><Globe size={17} className="mt-0.5 shrink-0" /><a href={settings.google_maps_url} target="_blank" rel="noreferrer" className="font-semibold underline">View on map</a></li>}
            {!hasDetails && <li className="rounded-2xl border-2 border-dashed border-chocolate/30 bg-softwhite p-4 text-xs font-semibold text-chocolate/65">Contact details are not configured yet. The message form above still works.</li>}
          </ul>
        </div>

        <div className="rounded-[2.5rem] border-[3px] border-chocolate bg-softwhite p-6">
          <h2 className="font-display text-xl font-bold">Opening hours</h2>
          <dl className="mt-3 space-y-1 text-sm">
            {Object.entries(settings.opening_hours || {}).map(([day, time]) => (
              <div key={day} className="flex justify-between gap-3 border-b border-chocolate/10 py-1">
                <dt className="font-semibold">{day}</dt><dd className="text-chocolate/65">{time}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-chocolate/55">Hours shown are the values entered in Settings.</p>
        </div>

        <div className="rounded-[2.5rem] border-[3px] border-chocolate bg-cream/70 p-6 text-sm">
          <h2 className="font-display text-xl font-bold">Delivery</h2>
          <p className="mt-2 text-chocolate/70">{settings.delivery_info || 'Delivery zones and fees are added by the business in the admin dashboard.'}</p>
        </div>
      </aside>
    </div>
  );
}
