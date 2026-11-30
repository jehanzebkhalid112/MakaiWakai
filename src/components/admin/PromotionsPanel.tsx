'use client';

import { useEffect, useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { adminFetch, fromUtcDate, jsonHeaders, toUtcDate } from './adminUtils';
import { formatMoney } from '@/lib/money';
import { formatDate } from '@/lib/dates';

interface Coupon {
  id: number;
  code: string;
  description: string | null;
  type: 'percent' | 'fixed';
  value: number;
  min_order: number;
  usage_limit: number | null;
  used_count: number;
  starts_at: string | null;
  expires_at: string | null;
  is_active: number;
}

interface Form {
  id: number | null;
  code: string;
  description: string;
  type: 'percent' | 'fixed';
  value: string;
  minOrder: string;
  usageLimit: string;
  startsAt: string;
  expiresAt: string;
  isActive: boolean;
}

const empty: Form = { id: null, code: '', description: '', type: 'percent', value: '', minOrder: '0', usageLimit: '', startsAt: '', expiresAt: '', isActive: true };

export default function PromotionsPanel() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [form, setForm] = useState<Form>(empty);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    try { setCoupons(await adminFetch<Coupon[]>('/api/coupons')); }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not load coupons.'); }
  };
  useEffect(() => { void load(); }, []);

  const edit = (coupon: Coupon) => {
    setForm({
      id: coupon.id, code: coupon.code, description: coupon.description || '', type: coupon.type, value: String(coupon.value),
      minOrder: String(coupon.min_order), usageLimit: coupon.usage_limit === null ? '' : String(coupon.usage_limit),
      startsAt: fromUtcDate(coupon.starts_at), expiresAt: fromUtcDate(coupon.expires_at), isActive: Boolean(coupon.is_active),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setNotice('');
    setError('');
    const body = {
      code: form.code.toUpperCase(),
      description: form.description,
      type: form.type,
      value: Number(form.value),
      minOrder: Number(form.minOrder || 0),
      usageLimit: form.usageLimit === '' ? null : Number(form.usageLimit),
      startsAt: toUtcDate(form.startsAt),
      expiresAt: toUtcDate(form.expiresAt),
      isActive: form.isActive,
    };
    try {
      if (form.id) await adminFetch('/api/coupons', { method: 'PATCH', headers: jsonHeaders(), body: JSON.stringify({ ...body, id: form.id }) });
      else await adminFetch('/api/coupons', { method: 'POST', headers: jsonHeaders(), body: JSON.stringify(body) });
      setForm(empty);
      setNotice('Coupon saved.');
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not save coupon.'); }
  };

  const remove = async (coupon: Coupon) => {
    if (!window.confirm(`Delete ${coupon.code}?`)) return;
    try {
      await adminFetch(`/api/coupons?id=${coupon.id}`, { method: 'DELETE' });
      await load();
      setNotice('Coupon deleted.');
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not delete coupon.'); }
  };

  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((current) => ({ ...current, [key]: value }));

  return (
    <div className="space-y-6">
      {notice && <p className="rounded-xl border-2 border-emerald-600 bg-white p-3 text-sm font-semibold text-emerald-700">{notice}</p>}
      {error && <p className="rounded-xl border-2 border-flame bg-white p-3 text-sm font-semibold text-flame">{error}</p>}

      <form onSubmit={save} className="space-y-4 rounded-[2rem] border-[3px] border-chocolate bg-softwhite p-5 shadow-softsticker">
        <div className="flex flex-wrap justify-between gap-2"><h3 className="font-display text-2xl font-bold">{form.id ? `Edit ${form.code}` : 'Add a promo code'}</h3>{form.id && <button type="button" onClick={() => setForm(empty)} className="btn-outline btn-small">Cancel edit</button>}</div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label><span className="label">Code *</span><input required pattern="[A-Z0-9_-]+" value={form.code} onChange={(event) => set('code', event.target.value.toUpperCase())} className="field" /></label>
          <label><span className="label">Type *</span><select value={form.type} onChange={(event) => set('type', event.target.value as Form['type'])} className="field"><option value="percent">Percent</option><option value="fixed">Fixed amount</option></select></label>
          <label><span className="label">Value *</span><input required type="number" min="0" step="1" value={form.value} onChange={(event) => set('value', event.target.value)} className="field" /></label>
          <label><span className="label">Minimum order</span><input type="number" min="0" value={form.minOrder} onChange={(event) => set('minOrder', event.target.value)} className="field" /></label>
          <label><span className="label">Usage limit</span><input type="number" min="1" value={form.usageLimit} onChange={(event) => set('usageLimit', event.target.value)} className="field" /></label>
          <label><span className="label">Starts at</span><input type="datetime-local" value={form.startsAt} onChange={(event) => set('startsAt', event.target.value)} className="field" /></label>
          <label><span className="label">Expires at</span><input type="datetime-local" value={form.expiresAt} onChange={(event) => set('expiresAt', event.target.value)} className="field" /></label>
          <label className="sm:col-span-2 lg:col-span-4"><span className="label">Description</span><input value={form.description} onChange={(event) => set('description', event.target.value)} className="field" /></label>
        </div>
        <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={form.isActive} onChange={(event) => set('isActive', event.target.checked)} /> Active</label>
        <p className="text-[11px] text-chocolate/55">Dates are stored in a format compatible with public offers. Usage limits and discounts are enforced at checkout.</p>
        <button type="submit" className="btn-primary w-full justify-center">{form.id ? 'Update coupon' : 'Create coupon'}</button>
      </form>

      <section className="rounded-[2rem] border-[3px] border-chocolate bg-softwhite p-4">
        <h3 className="font-display text-xl font-bold">Coupons ({coupons.length})</h3>
        <div className="mt-3 overflow-x-auto">
          <table className="data-table w-full min-w-[760px]">
            <thead><tr><th>Code</th><th>Discount</th><th>Minimum</th><th>Used</th><th>Expires</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>{coupons.map((coupon) => (
              <tr key={coupon.id}>
                <td className="font-display font-bold">{coupon.code}<span className="block text-xs font-normal text-chocolate/50">{coupon.description}</span></td>
                <td>{coupon.type === 'percent' ? `${coupon.value}%` : formatMoney(coupon.value)}</td>
                <td>{formatMoney(coupon.min_order)}</td>
                <td>{coupon.used_count}{coupon.usage_limit !== null ? ` / ${coupon.usage_limit}` : ''}</td>
                <td>{coupon.expires_at ? formatDate(coupon.expires_at) : '—'}</td>
                <td>{coupon.is_active ? 'Active' : 'Inactive'}</td>
                <td><div className="flex gap-2"><button type="button" onClick={() => edit(coupon)} className="btn-outline btn-small"><Pencil size={14} /> Edit</button><button type="button" onClick={() => remove(coupon)} className="btn-small border-2 border-flame text-flame"><Trash2 size={14} /></button></div></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
