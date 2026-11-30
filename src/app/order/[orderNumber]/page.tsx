import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import { getDb } from '@/lib/db';
import { getSettings } from '@/lib/settings';
import { formatMoney } from '@/lib/money';
import { Kernel } from '@/components/CornDecor';
import Mascot from '@/components/Mascot';
import PrintButton from '@/components/PrintButton';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ orderNumber: string }>; searchParams: Promise<{ new?: string }> };

export default async function ConfirmationPage({ params, searchParams }: Props) {
  const { orderNumber } = await params;
  const { new: isNew } = await searchParams;
  const db = getDb();
  const order = await db.prepare('SELECT * FROM orders WHERE order_number = ?').get(orderNumber) as Record<string, unknown> | undefined;
  if (!order) notFound();
  const items = await db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id) as {
    id: number; name_snapshot: string; size_name: string; options_json: string; quantity: number; line_total: number;
  }[];
  const settings = await getSettings();
  const address = order.address_json ? JSON.parse(String(order.address_json)) : null;
  const whatsapp = settings.whatsapp_number.replace(/[^\d]/g, '');

  return (
    <div className="relative overflow-hidden bg-cream py-14">
      {isNew === '1' && (
        <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
          {Array.from({ length: 18 }).map((_, index) => (
            <Kernel
              key={index}
              className="confetti absolute h-7 w-5"
              color={index % 2 ? '#FFC900' : '#FFE15A'}
              style={{ left: `${(index * 5.7) % 100}%`, animationDelay: `${(index % 6) * 0.18}s`, transform: `rotate(${(index % 4) * 35 - 40}deg)` }}
            />
          ))}
        </div>
      )}
      <div className="section-shell max-w-4xl">
        <div className="text-center">
          <div className="mx-auto flex justify-center"><Mascot mood="cheer" size={180} message="YAY! THANK YOU!" /></div>
          <h1 className="mt-6 font-display text-4xl font-bold sm:text-5xl">YAY! YOUR MAKAI IS ON ITS WAY!</h1>
          <p className="mx-auto mt-3 max-w-xl text-chocolate/70">
            We saved your order. Keep your order number handy — you can use it with your phone number to track progress.
          </p>
        </div>

        <article className="mt-10 rounded-[2.5rem] border-[3px] border-chocolate bg-softwhite p-6 shadow-sticker sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-dashed border-chocolate/25 pb-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-chocolate/50">Order number</p>
              <p className="font-display text-2xl font-bold">{String(order.order_number)}</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-bold uppercase tracking-widest text-chocolate/50">Status</p>
              <p className="inline-flex items-center gap-1 rounded-full bg-sunshine px-3 py-1 font-display text-sm font-bold"><CheckCircle2 size={14} /> {String(order.status).replaceAll('_', ' ')}</p>
            </div>
          </div>

          <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
            <div><dt className="font-bold text-chocolate/50">Customer</dt><dd className="font-semibold">{String(order.guest_name)}</dd></div>
            <div><dt className="font-bold text-chocolate/50">Phone</dt><dd className="font-semibold">{String(order.phone)}</dd></div>
            {order.guest_email ? <div><dt className="font-bold text-chocolate/50">Email</dt><dd className="font-semibold break-all">{String(order.guest_email)}</dd></div> : null}
            <div><dt className="font-bold text-chocolate/50">Payment method</dt><dd className="font-semibold">{String(order.payment_method).replaceAll('_', ' ')} · {String(order.payment_status).replaceAll('_', ' ')}</dd></div>
            <div><dt className="font-bold text-chocolate/50">Estimated time</dt><dd className="font-semibold">{settings.estimated_prep_minutes > 0 ? `${settings.estimated_prep_minutes} minutes (estimate)` : 'Not confirmed yet'}</dd></div>
            <div className="sm:col-span-2">
              <dt className="font-bold text-chocolate/50">{order.order_type === 'delivery' ? 'Delivery address' : 'Pickup'}</dt>
              <dd className="font-semibold">
                {order.order_type === 'delivery' && address
                  ? `${address.house}, ${address.street}, ${address.area}, ${address.city}${address.instructions ? ` — ${address.instructions}` : ''}`
                  : `Pickup${order.pickup_at ? ` at ${String(order.pickup_at)}` : ''}`}
              </dd>
            </div>
          </dl>

          <h2 className="mt-8 font-display text-xl font-bold">Ordered items</h2>
          <ul className="mt-3 space-y-3">
            {items.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 rounded-2xl bg-cream/60 p-3">
                <span><strong>{item.quantity} × {item.name_snapshot}</strong><span className="block text-xs text-chocolate/55">{item.size_name}{item.options_json !== '[]' ? ` · ${JSON.parse(item.options_json).join(', ')}` : ''}</span></span>
                <span className="font-bold">{formatMoney(item.line_total, String(order.currency))}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 space-y-1 border-t-2 border-chocolate/20 pt-4 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatMoney(Number(order.subtotal), String(order.currency))}</span></div>
            <div className="flex justify-between"><span>Discount</span><span>− {formatMoney(Number(order.discount), String(order.currency))}</span></div>
            <div className="flex justify-between"><span>Delivery</span><span>{formatMoney(Number(order.delivery_fee), String(order.currency))}</span></div>
            <div className="flex justify-between"><span>Tax</span><span>{formatMoney(Number(order.tax), String(order.currency))}</span></div>
            <div className="flex justify-between font-display text-xl font-bold"><span>Total</span><span>{formatMoney(Number(order.total), String(order.currency))}</span></div>
          </div>
        </article>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link href={`/track?order=${encodeURIComponent(String(order.order_number))}`} className="btn-primary justify-center">TRACK MY ORDER</Link>
          <Link href={whatsapp ? `https://wa.me/${whatsapp}?text=${encodeURIComponent(`Hi! I need help with order ${String(order.order_number)}`)}` : '/contact'} target={whatsapp ? '_blank' : undefined} rel="noreferrer" className="btn-outline justify-center">
            <MessageCircle size={17} /> WhatsApp support
          </Link>
          <PrintButton />
        </div>
      </div>
    </div>
  );
}
