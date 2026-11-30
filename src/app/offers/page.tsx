import type { Metadata } from 'next';
import Link from 'next/link';
import { TicketPercent } from 'lucide-react';
import PageHero from '@/components/PageHero';
import { getDb } from '@/lib/db';
import { formatMoney } from '@/lib/money';
import { formatDateTime } from '@/lib/dates';

export const metadata: Metadata = {
  title: 'Offers',
  description: 'Promo codes published by the business, with their real terms and expiry dates.',
};

export const dynamic = 'force-dynamic';

interface Coupon {
  id: number;
  code: string;
  description: string | null;
  type: 'percent' | 'fixed';
  value: number;
  min_order: number;
  usage_limit: number | null;
  used_count: number;
  expires_at: string | null;
}

export default async function OffersPage() {
  const offers = await getDb()
    .prepare(
      `SELECT id, code, description, type, value, min_order, usage_limit, used_count, expires_at
       FROM coupons
       WHERE is_active = 1 AND (starts_at IS NULL OR julianday(starts_at) <= julianday('now'))
         AND (expires_at IS NULL OR julianday(expires_at) >= julianday('now'))
       ORDER BY id DESC`,
    )
    .all() as Coupon[];

  return (
    <>
      <PageHero
        eyebrow="Published offers"
        title="DEALS ON THE CORNER"
        description="Only codes entered by the business appear here. Terms are shown exactly as stored."
        crumbs={[{ label: 'Offers' }]}
      />
      <div className="section-shell py-12">
        {offers.length === 0 ? (
          <div className="rounded-[2.5rem] border-[3px] border-dashed border-chocolate bg-cream/50 p-12 text-center">
            <TicketPercent className="mx-auto" size={42} />
            <h2 className="mt-4 font-display text-3xl font-bold">No offers published right now</h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-chocolate/65">
              We won&apos;t invent a discount. When the business adds a real promo code, it will appear here with its conditions.
            </p>
            <Link href="/menu" className="btn-primary mt-6">Explore the menu</Link>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {offers.map((offer) => (
              <article key={offer.id} className="relative overflow-hidden rounded-[2.5rem] border-[3px] border-chocolate bg-sunshine p-6 shadow-sticker">
                <span className="sticker-label">Promo code</span>
                <h2 className="mt-4 font-display text-3xl font-bold tracking-wide">{offer.code}</h2>
                <p className="mt-2 font-display text-xl font-bold text-flame">
                  {offer.type === 'percent' ? `${offer.value}% off` : `${formatMoney(offer.value)} off`}
                </p>
                {offer.description && <p className="mt-3 text-sm text-chocolate/70">{offer.description}</p>}
                <ul className="mt-4 space-y-1 text-xs font-semibold text-chocolate/60">
                  {offer.min_order > 0 && <li>Minimum order: {formatMoney(offer.min_order)}</li>}
                  {offer.expires_at && <li>Expires: {formatDateTime(offer.expires_at)}</li>}
                  {offer.usage_limit !== null && <li>Usage limit: {offer.usage_limit} · used {offer.used_count}</li>}
                </ul>
                <Link href="/menu" className="btn-brown btn-small mt-5 w-full justify-center">Use this code at checkout</Link>
              </article>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
