'use client';

import { useEffect, useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { adminFetch, jsonHeaders } from './adminUtils';
import { formatMoney } from '@/lib/money';

interface Zone {
  id: number;
  name: string;
  city: string | null;
  area_pattern: string | null;
  fee_pkr: number;
  min_order_pkr: number;
  estimated_minutes: number | null;
  is_active: number;
}

interface Form {
  id: number | null;
  name: string;
  city: string;
  areaPattern: string;
  fee: string;
  minOrder: string;
  estimatedMinutes: string;
  isActive: boolean;
}

const empty: Form = { id: null, name: '', city: '', areaPattern: '', fee: '', minOrder: '0', estimatedMinutes: '', isActive: true };

export default function DeliveryPanel() {
  const [zones, setZones] = useState<Zone[]>([]);
  const [form, setForm] = useState<Form>(empty);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    try { setZones(await adminFetch<Zone[]>('/api/delivery-zones')); }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not load zones.'); }
  };
  useEffect(() => { void load(); }, []);

  const edit = (zone: Zone) => {
    setForm({ id: zone.id, name: zone.name, city: zone.city || '', areaPattern: zone.area_pattern || '', fee: String(zone.fee_pkr), minOrder: String(zone.min_order_pkr), estimatedMinutes: zone.estimated_minutes === null ? '' : String(zone.estimated_minutes), isActive: Boolean(zone.is_active) });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setNotice('');
    setError('');
    const body = {
      name: form.name, city: form.city, areaPattern: form.areaPattern, fee: Number(form.fee),
      minOrder: Number(form.minOrder || 0), estimatedMinutes: form.estimatedMinutes === '' ? undefined : Number(form.estimatedMinutes), isActive: form.isActive,
    };
    try {
      if (form.id) await adminFetch('/api/delivery-zones', { method: 'PATCH', headers: jsonHeaders(), body: JSON.stringify({ ...body, id: form.id }) });
      else await adminFetch('/api/delivery-zones', { method: 'POST', headers: jsonHeaders(), body: JSON.stringify(body) });
      setForm(empty); setNotice('Delivery zone saved.'); await load();
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not save zone.'); }
  };

  const remove = async (zone: Zone) => {
    if (!window.confirm(`Delete ${zone.name}?`)) return;
    try { await adminFetch(`/api/delivery-zones?id=${zone.id}`, { method: 'DELETE' }); await load(); setNotice('Zone deleted.'); }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not delete zone.'); }
  };

  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((current) => ({ ...current, [key]: value }));

  return (
    <div className="space-y-6">
      {notice && <p className="rounded-xl border-2 border-emerald-600 bg-white p-3 text-sm font-semibold text-emerald-700">{notice}</p>}
      {error && <p className="rounded-xl border-2 border-flame bg-white p-3 text-sm font-semibold text-flame">{error}</p>}

      <form onSubmit={save} className="space-y-4 rounded-[2rem] border-[3px] border-chocolate bg-softwhite p-5 shadow-softsticker">
        <div className="flex flex-wrap justify-between gap-2"><h3 className="font-display text-2xl font-bold">{form.id ? `Edit ${form.name}` : 'Add a delivery zone'}</h3>{form.id && <button type="button" onClick={() => setForm(empty)} className="btn-outline btn-small">Cancel edit</button>}</div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label><span className="label">Zone name *</span><input required value={form.name} onChange={(event) => set('name', event.target.value)} className="field" /></label>
          <label><span className="label">City</span><input value={form.city} onChange={(event) => set('city', event.target.value)} className="field" /></label>
          <label><span className="label">Area pattern</span><input value={form.areaPattern} onChange={(event) => set('areaPattern', event.target.value)} className="field" /></label>
          <label><span className="label">Delivery fee *</span><input required type="number" min="0" value={form.fee} onChange={(event) => set('fee', event.target.value)} className="field" /></label>
          <label><span className="label">Minimum order</span><input type="number" min="0" value={form.minOrder} onChange={(event) => set('minOrder', event.target.value)} className="field" /></label>
          <label><span className="label">Estimated minutes</span><input type="number" min="1" value={form.estimatedMinutes} onChange={(event) => set('estimatedMinutes', event.target.value)} className="field" /></label>
        </div>
        <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={form.isActive} onChange={(event) => set('isActive', event.target.checked)} /> Active</label>
        <p className="text-[11px] text-chocolate/55">City must match exactly at checkout (case-insensitive). Area pattern is a case-insensitive substring. Blank fields act as wildcards. First matching active zone wins.</p>
        <button type="submit" className="btn-primary w-full justify-center">{form.id ? 'Update zone' : 'Create zone'}</button>
      </form>

      <section className="rounded-[2rem] border-[3px] border-chocolate bg-softwhite p-4">
        <h3 className="font-display text-xl font-bold">Delivery zones ({zones.length})</h3>
        {zones.length === 0 && <p className="mt-3 rounded-xl bg-cream/60 p-4 text-sm text-chocolate/60">No zones configured. Delivery checkout will be unavailable until a zone is added.</p>}
        <div className="mt-3 overflow-x-auto">
          <table className="data-table w-full min-w-[720px]">
            <thead><tr><th>Name</th><th>City</th><th>Area pattern</th><th>Fee</th><th>Minimum</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>{zones.map((zone) => (
              <tr key={zone.id}><td className="font-semibold">{zone.name}</td><td>{zone.city || 'Any'}</td><td>{zone.area_pattern || 'Any'}</td><td>{formatMoney(zone.fee_pkr)}</td><td>{formatMoney(zone.min_order_pkr)}</td><td>{zone.is_active ? 'Active' : 'Inactive'}</td><td><div className="flex gap-2"><button type="button" onClick={() => edit(zone)} className="btn-outline btn-small"><Pencil size={14} /> Edit</button><button type="button" onClick={() => remove(zone)} className="btn-small border-2 border-flame text-flame"><Trash2 size={14} /></button></div></td></tr>
            ))}</tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
