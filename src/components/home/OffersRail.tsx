'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Tag } from 'lucide-react';
import { formatDate } from '@/lib/dates';

interface Offer {
  code: string;
  description: string | null;
  type: 'percent' | 'fixed';
  value: number;
  min_order: number;
  expires_at: string | null;
}

export default function OffersRail() {
  const [offers, setOffers] = useState<Offer[]>([]);

  useEffect(() => {
    fetch('/api/offers', { cache: 'no-store' })
      .then((response) => response.json())
      .then((json) => json.ok && setOffers(json.data))
      .catch(() => {});
  }, []);

  return (
    <section id="offers" className="bg-sunshine py-20">
      <div className="section-shell">
        <div className="text-center">
          <span className="sticker-label bg-chocolate text-sunshine">Deals</span>
          <h2 className="mt-4 font-display text-4xl font-bold sm:text-5xl">GOOD FOOD. EVEN BETTER DEALS!</h2>
          <p className="mx-auto mt-3 max-w-xl text-chocolate/70">Check back often — offers are managed by the team and appear here automatically.</p>
        </div>

        {offers.length === 0 ? (
          <div className="mx-auto mt-10 max-w-2xl rounded-[2rem] border-[3px] border-dashed border-chocolate bg-softwhite/70 p-8 text-center">
            <Tag className="mx-auto" size={32} />
            <p className="mt-3 font-display text-xl font-bold">No active offers right now</p>
            <p className="mt-1 text-sm text-chocolate/60">The business can add discount codes, combos and seasonal specials from the admin dashboard.</p>
          </div>
        ) : (
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {offers.map((offer) => (
              <article key={offer.code} className="rounded-[2rem] border-[3px] border-chocolate bg-softwhite p-6 shadow-softsticker">
                <p className="font-display text-3xl font-bold text-flame">
                  {offer.type === 'percent' ? `${offer.value}% OFF` : `${offer.value} PKR OFF`}
                </p>
                <p className="mt-2 text-sm text-chocolate/70">{offer.description || 'Use this code at checkout.'}</p>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <code className="rounded-lg border-2 border-dashed border-chocolate bg-cream px-3 py-1.5 font-bold">{offer.code}</code>
                  <Link href="/menu" className="btn-brown btn-small">Use offer</Link>
                </div>
                <p className="mt-3 text-[11px] text-chocolate/50">
                  Min order {offer.min_order} PKR{offer.expires_at ? ` · Ends ${formatDate(offer.expires_at)}` : ''}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
