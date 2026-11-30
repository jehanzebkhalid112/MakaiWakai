'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Check, Clock3, MapPin, PackageCheck, ReceiptText, Search, Truck } from 'lucide-react';
import { formatMoney } from '@/lib/money';
import { formatDateTime } from '@/lib/dates';

interface TrackedItem {
  name_snapshot: string;
  quantity: number;
  size_name: string;
  options_json: string;
}

interface TrackedOrder {
  order_number: string;
  status: string;
  order_type: string;
  total: number;
  created_at: string;
  currency: string;
  payment_status: string;
  estimatedMinutes: number;
  items: TrackedItem[];
}

const STATUSES = [
  { key: 'order_received', label: 'Order received', icon: ReceiptText },
  { key: 'confirmed', label: 'Confirmed', icon: Check },
  { key: 'preparing', label: 'Preparing', icon: PackageCheck },
  { key: 'ready', label: 'Ready', icon: Clock3 },
  { key: 'out_for_delivery', label: 'Out for delivery', icon: Truck },
  { key: 'delivered', label: 'Delivered', icon: MapPin },
];

export default function TrackForm({ initialOrder = '' }: { initialOrder?: string }) {
  const [orderNumber, setOrderNumber] = useState(initialOrder.toUpperCase());
  const [phone, setPhone] = useState('');
  const [result, setResult] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const track = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);
    const response = await fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderNumber, phone }),
    });
    const json = await response.json();
    setLoading(false);
    if (!response.ok) {
      setError(json.message || 'We could not find that order.');
      return;
    }
    setResult(json.data);
  };

  const workflow = result?.order_type === 'pickup' ? STATUSES.filter((status) => status.key !== 'out_for_delivery') : STATUSES;
  const activeIndex = workflow.findIndex((status) => status.key === result?.status);

  return (
    <div className="section-shell py-12">
      <div className="mx-auto max-w-3xl rounded-[2.5rem] border-[3px] border-chocolate bg-softwhite p-6 shadow-softsticker sm:p-8">
        <h2 className="font-display text-2xl font-bold">Find your order</h2>
        <p className="mt-1 text-sm text-chocolate/60">Enter the same order number and phone number you used at checkout.</p>
        <form onSubmit={track} className="mt-5 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <label className="block">
            <span className="label">Order number</span>
            <input required value={orderNumber} onChange={(event) => setOrderNumber(event.target.value.toUpperCase())} className="field" placeholder="MW-..." />
          </label>
          <label className="block">
            <span className="label">Phone number</span>
            <input required value={phone} onChange={(event) => setPhone(event.target.value)} className="field" placeholder="03..." />
          </label>
          <button type="submit" disabled={loading} className="btn-primary sm:mt-6 justify-center disabled:opacity-50">
            <Search size={17} /> {loading ? 'Checking...' : 'Track'}
          </button>
        </form>
        {error && <p className="mt-4 rounded-xl border-2 border-flame bg-white p-3 text-sm font-semibold text-flame">{error}</p>}
      </div>

      {result && (
        <div className="mx-auto mt-8 max-w-3xl animate-pop">
          <article className="rounded-[2.5rem] border-[3px] border-chocolate bg-softwhite p-6 shadow-sticker sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-dashed border-chocolate/20 pb-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-chocolate/50">Order</p>
                <h2 className="font-display text-2xl font-bold">{result.order_number}</h2>
                <p className="mt-1 text-xs text-chocolate/55">Placed {formatDateTime(result.created_at)}</p>
              </div>
              <div className="text-right">
                <p className="text-xs font-bold uppercase tracking-widest text-chocolate/50">Current status</p>
                <p className="mt-1 rounded-full bg-sunshine px-3 py-1 font-display text-sm font-bold uppercase">
                  {result.status.replaceAll('_', ' ')}
                </p>
              </div>
            </div>

            {result.status === 'cancelled' ? (
              <p className="mt-5 rounded-2xl border-2 border-flame bg-white p-4 text-sm font-semibold text-flame">
                This order was cancelled. Contact the business for help.
              </p>
            ) : (
              <ol className="mt-6 grid gap-3 sm:grid-cols-2">
                {workflow.map((status, index) => {
                  const Icon = status.icon;
                  const done = index < activeIndex || result.status === 'delivered';
                  const active = index === activeIndex;
                  return (
                    <li
                      key={status.key}
                      className={`flex items-center gap-3 rounded-2xl border-2 p-3 text-sm font-bold ${active ? 'border-chocolate bg-sunshine shadow-hard' : done ? 'border-chocolate/30 bg-cream/60' : 'border-chocolate/10 bg-softwhite text-chocolate/40'}`}
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-chocolate bg-softwhite text-chocolate">
                        <Icon size={17} />
                      </span>
                      {status.label}
                      {done && <Check size={15} className="ml-auto text-green-700" />}
                    </li>
                  );
                })}
              </ol>
            )}

            <p className="mt-5 rounded-2xl bg-cream/70 p-4 text-xs text-chocolate/65">
              {result.estimatedMinutes > 0 ? (
                <>
                  Estimated preparation time: <strong>{result.estimatedMinutes} minutes</strong>. This is an estimate, not a guaranteed delivery time. Status changes are entered by the business.
                </>
              ) : (
                'Preparation time has not been confirmed yet. Status changes are entered by the business.'
              )}
            </p>

            <h3 className="mt-6 font-display text-lg font-bold">Items in this order</h3>
            <ul className="mt-2 space-y-2 text-sm">
              {result.items.map((item, index) => (
                <li key={index} className="flex justify-between gap-3 rounded-xl bg-cream/50 p-3">
                  <span>
                    <strong>{item.quantity} × {item.name_snapshot}</strong>
                    <span className="block text-xs text-chocolate/55">{item.size_name}{item.options_json !== '[]' ? ` · ${JSON.parse(item.options_json).join(', ')}` : ''}</span>
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex justify-between border-t-2 border-chocolate/20 pt-4 font-display text-lg font-bold">
              <span>Total</span><span>{formatMoney(result.total, result.currency)}</span>
            </div>
            <p className="mt-2 text-xs capitalize text-chocolate/55">Payment: {result.payment_status.replaceAll('_', ' ')}</p>
          </article>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link href={`/order/${result.order_number}`} className="btn-outline btn-small">View receipt</Link>
            <Link href="/contact" className="btn-outline btn-small">Need help?</Link>
          </div>
        </div>
      )}
    </div>
  );
}
