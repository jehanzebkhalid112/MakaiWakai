'use client';

import { useEffect, useState } from 'react';
import { Star, Trash2 } from 'lucide-react';
import { adminFetch, jsonHeaders } from './adminUtils';
import { formatDate } from '@/lib/dates';

interface Review {
  id: number;
  product_id: number;
  product_name: string | null;
  display_name: string;
  rating: number;
  title: string | null;
  body: string;
  status: string;
  admin_reply: string | null;
  created_at: string;
}

export default function ReviewsPanel() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [replies, setReplies] = useState<Record<number, string>>({});
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const data = await adminFetch<Review[]>('/api/admin/reviews');
      setReviews(data);
      setReplies(Object.fromEntries(data.map((item) => [item.id, item.admin_reply || ''])));
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not load reviews.'); }
  };
  useEffect(() => { void load(); }, []);

  const update = async (review: Review, patch: { status?: string; adminReply?: string }) => {
    try {
      await adminFetch(`/api/admin/reviews/${review.id}`, { method: 'PATCH', headers: jsonHeaders(), body: JSON.stringify(patch) });
      setNotice('Review updated.');
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not update review.'); }
  };

  const remove = async (review: Review) => {
    if (!window.confirm('Delete this review permanently?')) return;
    try {
      await adminFetch(`/api/admin/reviews/${review.id}`, { method: 'DELETE' });
      await load();
      setNotice('Review deleted.');
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not delete review.'); }
  };

  return (
    <div className="space-y-4">
      {notice && <p className="rounded-xl border-2 border-emerald-600 bg-white p-3 text-sm font-semibold text-emerald-700">{notice}</p>}
      {error && <p className="rounded-xl border-2 border-flame bg-white p-3 text-sm font-semibold text-flame">{error}</p>}
      {reviews.length === 0 && <p className="rounded-2xl border-2 border-dashed border-chocolate/20 bg-cream/50 p-8 text-center text-sm text-chocolate/60">No reviews submitted yet.</p>}
      <div className="grid gap-4 lg:grid-cols-2">
        {reviews.map((review) => (
          <article key={review.id} className="rounded-[2rem] border-[3px] border-chocolate bg-softwhite p-5 shadow-softsticker">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div><h4 className="font-display text-lg font-bold">{review.title || review.product_name || `Product #${review.product_id}`}</h4><p className="text-xs text-chocolate/55">{review.display_name} · {formatDate(review.created_at)}</p></div>
              <span className="flex items-center gap-1 rounded-full bg-sunshine px-2 py-1 text-xs font-bold">{Array.from({ length: review.rating }).map((_, index) => <Star key={index} size={12} fill="currentColor" />)}</span>
            </div>
            <p className="mt-3 text-sm text-chocolate/75">{review.body}</p>
            <p className="mt-2 text-xs font-bold capitalize">Status: {review.status}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {review.status !== 'approved' && <button type="button" onClick={() => update(review, { status: 'approved' })} className="btn-outline btn-small">Approve</button>}
              {review.status !== 'hidden' && <button type="button" onClick={() => update(review, { status: 'hidden' })} className="btn-outline btn-small">Hide</button>}
              <button type="button" onClick={() => remove(review)} className="btn-small border-2 border-flame text-flame"><Trash2 size={14} /> Delete</button>
            </div>
            <label className="mt-3 block"><span className="label">Admin reply</span><textarea rows={2} value={replies[review.id] || ''} onChange={(event) => setReplies((current) => ({ ...current, [review.id]: event.target.value }))} className="field" /></label>
            <button type="button" onClick={() => update(review, { adminReply: replies[review.id] || '' })} className="btn-primary btn-small mt-2">Save reply</button>
          </article>
        ))}
      </div>
    </div>
  );
}
