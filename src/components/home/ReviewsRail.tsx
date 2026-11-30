'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Star } from 'lucide-react';
import { formatDate } from '@/lib/dates';

interface Review {
  id: number;
  display_name: string;
  rating: number;
  title: string | null;
  body: string;
  created_at: string;
}

export default function ReviewsRail() {
  const [reviews, setReviews] = useState<Review[]>([]);

  useEffect(() => {
    fetch('/api/reviews', { cache: 'no-store' })
      .then((response) => response.json())
      .then((json) => json.ok && setReviews(json.data))
      .catch(() => {});
  }, []);

  return (
    <section id="reviews" className="bg-cream py-20">
      <div className="section-shell">
        <div className="text-center">
          <span className="sticker-label">Real customers</span>
          <h2 className="mt-4 font-display text-4xl font-bold sm:text-5xl">THE LOVE IS REAL!</h2>
          <p className="mx-auto mt-3 max-w-xl text-chocolate/65">Only reviews from verified orders are shown here.</p>
        </div>

        {reviews.length === 0 ? (
          <div className="mx-auto mt-10 max-w-2xl rounded-[2rem] border-[3px] border-dashed border-chocolate bg-softwhite p-8 text-center">
            <span className="text-4xl">💬</span>
            <p className="mt-3 font-display text-xl font-bold">No verified reviews yet</p>
            <p className="mt-1 text-sm text-chocolate/60">
              After receiving an order, customers can submit a review in their account. Approved reviews will appear here.
            </p>
            <Link href="/menu" className="btn-primary mt-5">Be the first to order</Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {reviews.map((review) => (
              <article key={review.id} className="relative rounded-[2rem] border-[3px] border-chocolate bg-softwhite p-6 shadow-softsticker">
                <div className="flex gap-1 text-sunshine">
                  {Array.from({ length: review.rating }).map((_, i) => <Star key={i} size={16} fill="currentColor" />)}
                </div>
                <p className="mt-3 font-display text-lg font-bold">{review.title || review.display_name}</p>
                <p className="mt-2 text-sm leading-relaxed text-chocolate/70">“{review.body}”</p>
                <p className="mt-4 text-xs font-bold uppercase tracking-wide text-chocolate/50">{review.display_name} · {formatDate(review.created_at)}</p>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
