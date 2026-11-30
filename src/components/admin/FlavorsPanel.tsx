'use client';

import { useEffect, useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import ImageUpload from './ImageUpload';
import { adminFetch, jsonHeaders } from './adminUtils';

interface Flavor {
  id: number;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  mood_key: string;
  image: string;
  is_active: number;
  sort_order: number;
  colors: Record<string, string>;
}

interface Form {
  id: number | null;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  moodKey: string;
  image: string;
  isActive: boolean;
  sortOrder: string;
  primary: string;
  secondary: string;
  accent: string;
  bg: string;
}

const empty: Form = { id: null, name: '', slug: '', tagline: '', description: '', moodKey: '', image: '', isActive: true, sortOrder: '0', primary: '#FFC900', secondary: '#FFE15A', accent: '#FF8A00', bg: '#FFF6D8' };

export default function FlavorsPanel() {
  const [flavors, setFlavors] = useState<Flavor[]>([]);
  const [form, setForm] = useState<Form>(empty);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    try { setFlavors(await adminFetch<Flavor[]>('/api/flavors')); }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not load flavors.'); }
  };
  useEffect(() => { void load(); }, []);

  const edit = (flavor: Flavor) => {
    setForm({
      id: flavor.id, name: flavor.name, slug: flavor.slug, tagline: flavor.tagline || '', description: flavor.description || '',
      moodKey: flavor.mood_key, image: flavor.image || '', isActive: Boolean(flavor.is_active), sortOrder: String(flavor.sort_order),
      primary: flavor.colors?.primary || '#FFC900', secondary: flavor.colors?.secondary || '#FFE15A',
      accent: flavor.colors?.accent || '#FF8A00', bg: flavor.colors?.bg || '#FFF6D8',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setNotice('');
    setError('');
    const body = {
      name: form.name, slug: form.slug, tagline: form.tagline, description: form.description, moodKey: form.moodKey,
      image: form.image, isActive: form.isActive, sortOrder: Number(form.sortOrder || 0),
      colors: { primary: form.primary, secondary: form.secondary, accent: form.accent, bg: form.bg },
    };
    try {
      if (form.id) await adminFetch(`/api/flavors/${form.id}`, { method: 'PATCH', headers: jsonHeaders(), body: JSON.stringify(body) });
      else await adminFetch('/api/flavors', { method: 'POST', headers: jsonHeaders(), body: JSON.stringify(body) });
      setForm(empty);
      setNotice('Flavor saved.');
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not save flavor.'); }
  };

  const remove = async (flavor: Flavor) => {
    if (!window.confirm(`Delete ${flavor.name}? Products using it will lose the flavor link.`)) return;
    try {
      await adminFetch(`/api/flavors/${flavor.id}`, { method: 'DELETE' });
      await load();
      setNotice('Flavor deleted.');
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not delete flavor.'); }
  };

  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((current) => ({ ...current, [key]: value }));

  return (
    <div className="space-y-6">
      {notice && <p className="rounded-xl border-2 border-emerald-600 bg-white p-3 text-sm font-semibold text-emerald-700">{notice}</p>}
      {error && <p className="rounded-xl border-2 border-flame bg-white p-3 text-sm font-semibold text-flame">{error}</p>}

      <form onSubmit={save} className="space-y-4 rounded-[2rem] border-[3px] border-chocolate bg-softwhite p-5 shadow-softsticker">
        <div className="flex flex-wrap justify-between gap-2"><h3 className="font-display text-2xl font-bold">{form.id ? `Edit ${form.name}` : 'Add a flavor'}</h3>{form.id && <button type="button" onClick={() => setForm(empty)} className="btn-outline btn-small">Cancel edit</button>}</div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label><span className="label">Name *</span><input required value={form.name} onChange={(event) => set('name', event.target.value)} className="field" /></label>
          <label><span className="label">Slug *</span><input required pattern="[a-z0-9-]+" value={form.slug} onChange={(event) => set('slug', event.target.value)} className="field" /></label>
          <label><span className="label">Mood key *</span><input required value={form.moodKey} onChange={(event) => set('moodKey', event.target.value)} className="field" /></label>
          <label><span className="label">Sort order</span><input type="number" value={form.sortOrder} onChange={(event) => set('sortOrder', event.target.value)} className="field" /></label>
          <label className="sm:col-span-2"><span className="label">Tagline</span><input value={form.tagline} onChange={(event) => set('tagline', event.target.value)} className="field" /></label>
          <label className="sm:col-span-2 lg:col-span-4"><span className="label">Description</span><textarea rows={3} value={form.description} onChange={(event) => set('description', event.target.value)} className="field" /></label>
        </div>
        <ImageUpload value={form.image} onChange={(url) => set('image', url)} />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {(['primary', 'secondary', 'accent', 'bg'] as const).map((key) => (
            <label key={key}><span className="label">{key}</span><input type="color" value={form[key]} onChange={(event) => set(key, event.target.value)} className="h-12 w-full cursor-pointer rounded-xl border-2 border-chocolate/20 bg-white p-1" /></label>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={form.isActive} onChange={(event) => set('isActive', event.target.checked)} /> Active on storefront</label>
        <button type="submit" className="btn-primary w-full justify-center">{form.id ? 'Update flavor' : 'Create flavor'}</button>
      </form>

      <section className="rounded-[2rem] border-[3px] border-chocolate bg-softwhite p-4">
        <h3 className="font-display text-xl font-bold">Flavors ({flavors.length})</h3>
        <div className="mt-3 overflow-x-auto">
          <table className="data-table w-full min-w-[640px]">
            <thead><tr><th>Name</th><th>Mood</th><th>Active</th><th>Actions</th></tr></thead>
            <tbody>{flavors.map((flavor) => (
              <tr key={flavor.id}><td className="font-semibold">{flavor.name}<span className="block text-xs text-chocolate/50">{flavor.slug}</span></td><td>{flavor.mood_key}</td><td>{flavor.is_active ? 'Yes' : 'No'}</td><td><div className="flex gap-2"><button type="button" onClick={() => edit(flavor)} className="btn-outline btn-small"><Pencil size={14} /> Edit</button><button type="button" onClick={() => remove(flavor)} className="btn-small border-2 border-flame text-flame"><Trash2 size={14} /></button></div></td></tr>
            ))}</tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
