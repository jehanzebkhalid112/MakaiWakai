'use client';

import { useEffect, useState } from 'react';
import { DEFAULT_HOURS, type PaymentMethodKey, type StoreSettings } from '@/lib/default-settings';
import { useSettings } from '@/context/SettingsContext';
import { adminFetch, jsonHeaders } from './adminUtils';

const PAYMENT_LABELS: Record<PaymentMethodKey, string> = {
  cash_on_delivery: 'Cash on Delivery',
  cash_on_pickup: 'Cash on Pickup',
  bank_transfer: 'Bank Transfer',
  easypaisa: 'Easypaisa',
  jazzcash: 'JazzCash',
  card: 'Online Card Payment (requires gateway)',
};

export default function SettingsPanel() {
  const { refresh } = useSettings();
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    adminFetch<StoreSettings>('/api/admin/settings').then(setSettings).catch((err) => setError(err.message));
  }, []);

  if (!settings) return <p className="text-sm text-chocolate/60">{error || 'Loading settings...'}</p>;

  const set = <K extends keyof StoreSettings>(key: K, value: StoreSettings[K]) => setSettings((current) => current ? { ...current, [key]: value } : current);
  const setHour = (day: string, value: string) => set('opening_hours', { ...settings.opening_hours, [day]: value });
  const setPayment = (key: PaymentMethodKey, value: boolean) => set('payment_methods', { ...settings.payment_methods, [key]: value });

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setNotice(''); setError('');
    try {
      const result = await adminFetch<StoreSettings>('/api/settings', { method: 'PATCH', headers: jsonHeaders(), body: JSON.stringify(settings) });
      setSettings(result);
      await refresh();
      setNotice('Settings saved. The storefront now uses these values.');
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not save settings.'); }
  };

  return (
    <form onSubmit={save} className="space-y-6">
      {notice && <p className="rounded-xl border-2 border-emerald-600 bg-white p-3 text-sm font-semibold text-emerald-700">{notice}</p>}
      {error && <p className="rounded-xl border-2 border-flame bg-white p-3 text-sm font-semibold text-flame">{error}</p>}

      <section className="space-y-4 rounded-[2rem] border-[3px] border-chocolate bg-softwhite p-5 shadow-softsticker">
        <h3 className="font-display text-2xl font-bold">Brand & copy</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <label><span className="label">Site name</span><input value={settings.site_name} onChange={(event) => set('site_name', event.target.value)} className="field" /></label>
          <label><span className="label">Slogan</span><input value={settings.slogan} onChange={(event) => set('slogan', event.target.value)} className="field" /></label>
          <label className="sm:col-span-2"><span className="label">Announcement</span><textarea rows={2} value={settings.announcement} onChange={(event) => set('announcement', event.target.value)} className="field" /></label>
          <label><span className="label">Hero headline</span><input value={settings.hero_headline} onChange={(event) => set('hero_headline', event.target.value)} className="field" /></label>
          <label><span className="label">Hero subtext</span><input value={settings.hero_subtext} onChange={(event) => set('hero_subtext', event.target.value)} className="field" /></label>
          <label><span className="label">Primary button</span><input value={settings.primary_button_label} onChange={(event) => set('primary_button_label', event.target.value)} className="field" /></label>
          <label><span className="label">Secondary button</span><input value={settings.secondary_button_label} onChange={(event) => set('secondary_button_label', event.target.value)} className="field" /></label>
          <label className="sm:col-span-2"><span className="label">About text</span><textarea rows={3} value={settings.about_text} onChange={(event) => set('about_text', event.target.value)} className="field" /></label>
          <label className="sm:col-span-2"><span className="label">Footer text</span><textarea rows={2} value={settings.footer_text} onChange={(event) => set('footer_text', event.target.value)} className="field" /></label>
        </div>
      </section>

      <section className="space-y-4 rounded-[2rem] border-[3px] border-chocolate bg-softwhite p-5 shadow-softsticker">
        <h3 className="font-display text-2xl font-bold">Contact & social</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <label><span className="label">Contact phone</span><input value={settings.contact_phone} onChange={(event) => set('contact_phone', event.target.value)} className="field" /></label>
          <label><span className="label">WhatsApp number</span><input value={settings.whatsapp_number} onChange={(event) => set('whatsapp_number', event.target.value)} className="field" /></label>
          <label><span className="label">Contact email</span><input type="email" value={settings.contact_email} onChange={(event) => set('contact_email', event.target.value)} className="field" /></label>
          <label><span className="label">Contact address</span><input value={settings.contact_address} onChange={(event) => set('contact_address', event.target.value)} className="field" /></label>
          <label><span className="label">Instagram URL</span><input value={settings.instagram_url} onChange={(event) => set('instagram_url', event.target.value)} className="field" /></label>
          <label><span className="label">Facebook URL</span><input value={settings.facebook_url} onChange={(event) => set('facebook_url', event.target.value)} className="field" /></label>
          <label><span className="label">TikTok URL</span><input value={settings.tiktok_url} onChange={(event) => set('tiktok_url', event.target.value)} className="field" /></label>
          <label><span className="label">Google Maps URL</span><input value={settings.google_maps_url} onChange={(event) => set('google_maps_url', event.target.value)} className="field" /></label>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Object.keys(DEFAULT_HOURS).map((day) => (
            <label key={day}><span className="label">{day}</span><input value={settings.opening_hours[day] || ''} onChange={(event) => setHour(day, event.target.value)} className="field" /></label>
          ))}
        </div>
        <label><span className="label">Delivery information</span><textarea rows={2} value={settings.delivery_info} onChange={(event) => set('delivery_info', event.target.value)} className="field" /></label>
      </section>

      <section className="space-y-4 rounded-[2rem] border-[3px] border-chocolate bg-softwhite p-5 shadow-softsticker">
        <h3 className="font-display text-2xl font-bold">Ordering & payments</h3>
        <div className="grid gap-4 sm:grid-cols-3">
          <label><span className="label">Currency</span><input value={settings.currency} onChange={(event) => set('currency', event.target.value)} className="field" /></label>
          <label><span className="label">Tax rate (percent)</span><input type="number" min="0" step="0.01" value={settings.tax_rate} onChange={(event) => set('tax_rate', Number(event.target.value))} className="field" /></label>
          <label><span className="label">Estimated prep minutes</span><input type="number" min="1" value={settings.estimated_prep_minutes} onChange={(event) => set('estimated_prep_minutes', Number(event.target.value))} className="field" /></label>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {(Object.keys(PAYMENT_LABELS) as PaymentMethodKey[]).filter((key) => key !== 'cash_on_pickup').map((key) => (
            <label key={key} className={`flex items-start gap-2 rounded-xl border-2 p-3 text-sm font-semibold ${key === 'card' ? 'border-flame/40 bg-flame/5' : 'border-chocolate/15 bg-cream/40'}`}>
              <input type="checkbox" checked={settings.payment_methods[key]} onChange={(event) => setPayment(key, event.target.checked)} className="mt-0.5" />
              <span>{PAYMENT_LABELS[key]}</span>
            </label>
          ))}
        </div>
        <label><span className="label">Online payment note</span><textarea rows={2} value={settings.online_payment_note} onChange={(event) => set('online_payment_note', event.target.value)} className="field" /></label>
        <p className="rounded-xl border-2 border-flame bg-white p-3 text-xs font-semibold text-flame">
          Card payments are rejected by checkout even if enabled, because no payment gateway is integrated. Bank transfer, Easypaisa and JazzCash require manual payment verification.
        </p>
      </section>

      <button type="submit" className="btn-primary w-full justify-center">Save settings</button>
    </form>
  );
}
