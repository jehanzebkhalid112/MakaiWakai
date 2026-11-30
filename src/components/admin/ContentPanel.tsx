'use client';

import { useEffect, useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { adminFetch, jsonHeaders } from './adminUtils';
import { LEGAL_PAGES } from '@/lib/legal';

interface Faq {
  id: number;
  question: string;
  answer: string;
  category: string;
  sort_order: number;
  is_published: number;
}

interface FaqForm {
  id: number | null;
  question: string;
  answer: string;
  category: string;
  sortOrder: string;
  isPublished: boolean;
}

const emptyFaq: FaqForm = { id: null, question: '', answer: '', category: 'General', sortOrder: '0', isPublished: true };

export default function ContentPanel() {
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [faqForm, setFaqForm] = useState<FaqForm>(emptyFaq);
  const [legal, setLegal] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const data = await adminFetch<Faq[]>('/api/faqs?all=true');
      setFaqs(data);
      const entries = await Promise.all(LEGAL_PAGES.map(async (page) => {
        const result = await adminFetch<{ body: string }>(`/api/legal/${page.slug}`);
        return [page.slug, result.body || ''] as const;
      }));
      setLegal(Object.fromEntries(entries));
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not load content.'); }
  };
  useEffect(() => { void load(); }, []);

  const saveFaq = async (event: React.FormEvent) => {
    event.preventDefault();
    setNotice(''); setError('');
    const body = {
      question: faqForm.question, answer: faqForm.answer, category: faqForm.category,
      sortOrder: Number(faqForm.sortOrder || 0), isPublished: faqForm.isPublished,
    };
    try {
      if (faqForm.id) await adminFetch('/api/faqs', { method: 'PATCH', headers: jsonHeaders(), body: JSON.stringify({ ...body, id: faqForm.id }) });
      else await adminFetch('/api/faqs', { method: 'POST', headers: jsonHeaders(), body: JSON.stringify(body) });
      setFaqForm(emptyFaq); setNotice('FAQ saved.'); await load();
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not save FAQ.'); }
  };

  const removeFaq = async (faq: Faq) => {
    if (!window.confirm('Delete this FAQ?')) return;
    try { await adminFetch(`/api/faqs?id=${faq.id}`, { method: 'DELETE' }); await load(); setNotice('FAQ deleted.'); }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not delete FAQ.'); }
  };

  const saveLegal = async (slug: string) => {
    setNotice(''); setError('');
    try {
      await adminFetch(`/api/legal/${slug}`, { method: 'PATCH', headers: jsonHeaders(), body: JSON.stringify({ body: legal[slug] || '' }) });
      setNotice('Policy saved.');
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not save policy.'); }
  };

  return (
    <div className="space-y-6">
      {notice && <p className="rounded-xl border-2 border-emerald-600 bg-white p-3 text-sm font-semibold text-emerald-700">{notice}</p>}
      {error && <p className="rounded-xl border-2 border-flame bg-white p-3 text-sm font-semibold text-flame">{error}</p>}

      <section className="space-y-4 rounded-[2rem] border-[3px] border-chocolate bg-softwhite p-5 shadow-softsticker">
        <h3 className="font-display text-2xl font-bold">FAQs</h3>
        <form onSubmit={saveFaq} className="grid gap-3 sm:grid-cols-2">
          <label className="sm:col-span-2"><span className="label">Question *</span><input required value={faqForm.question} onChange={(event) => setFaqForm({ ...faqForm, question: event.target.value })} className="field" /></label>
          <label className="sm:col-span-2"><span className="label">Answer *</span><textarea required rows={3} value={faqForm.answer} onChange={(event) => setFaqForm({ ...faqForm, answer: event.target.value })} className="field" /></label>
          <label><span className="label">Category</span><input value={faqForm.category} onChange={(event) => setFaqForm({ ...faqForm, category: event.target.value })} className="field" /></label>
          <label><span className="label">Sort order</span><input type="number" value={faqForm.sortOrder} onChange={(event) => setFaqForm({ ...faqForm, sortOrder: event.target.value })} className="field" /></label>
          <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={faqForm.isPublished} onChange={(event) => setFaqForm({ ...faqForm, isPublished: event.target.checked })} /> Published</label>
          <div className="flex gap-2 sm:justify-end">
            {faqForm.id && <button type="button" onClick={() => setFaqForm(emptyFaq)} className="btn-outline btn-small">Cancel</button>}
            <button type="submit" className="btn-primary btn-small">{faqForm.id ? 'Update FAQ' : 'Add FAQ'}</button>
          </div>
        </form>
        <div className="space-y-2">
          {faqs.map((faq) => (
            <article key={faq.id} className="rounded-2xl border-2 border-chocolate/15 bg-cream/40 p-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div><p className="font-display font-bold">{faq.question}</p><p className="text-xs text-chocolate/55">{faq.category} · {faq.is_published ? 'Published' : 'Draft'}</p></div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setFaqForm({ id: faq.id, question: faq.question, answer: faq.answer, category: faq.category, sortOrder: String(faq.sort_order), isPublished: Boolean(faq.is_published) })} className="btn-outline btn-small"><Pencil size={14} /> Edit</button>
                  <button type="button" onClick={() => removeFaq(faq)} className="btn-small border-2 border-flame text-flame"><Trash2 size={14} /></button>
                </div>
              </div>
              <p className="mt-2 line-clamp-2 text-xs text-chocolate/65">{faq.answer}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-4 rounded-[2rem] border-[3px] border-chocolate bg-softwhite p-5 shadow-softsticker">
        <h3 className="font-display text-2xl font-bold">Legal pages</h3>
        <p className="text-sm text-chocolate/65">Add the business&apos;s approved policy text. Blank pages show an honest empty state publicly.</p>
        {LEGAL_PAGES.map((page) => (
          <details key={page.slug} className="rounded-2xl border-2 border-chocolate/15 bg-cream/40 p-4">
            <summary className="cursor-pointer font-display font-bold">{page.title}</summary>
            <textarea rows={8} value={legal[page.slug] || ''} onChange={(event) => setLegal((current) => ({ ...current, [page.slug]: event.target.value }))} className="field mt-3" placeholder="Paste the approved policy text here..." />
            <button type="button" onClick={() => saveLegal(page.slug)} className="btn-primary btn-small mt-2">Save policy</button>
          </details>
        ))}
      </section>
    </div>
  );
}
