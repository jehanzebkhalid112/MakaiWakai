'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Minus, Plus, Trash2 } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { formatMoney } from '@/lib/money';
import PageHero from '@/components/PageHero';

export default function CartPage() {
  const { items, updateQuantity, removeItem, subtotal, totalItems, hasUnpriced } = useCart();

  return (
    <>
      <PageHero eyebrow="Almost there" title="YOUR CORN BAG" description="Check your picks before heading to checkout." crumbs={[{ label: 'Cart' }]} />
      <div className="section-shell py-12">
        {items.length === 0 ? (
          <div className="rounded-[2.5rem] border-[3px] border-dashed border-chocolate bg-cream/50 p-12 text-center">
            <span className="text-6xl">🌽</span>
            <h2 className="mt-4 font-display text-3xl font-bold">Your bag is empty</h2>
            <p className="mt-2 text-chocolate/60">Let&apos;s fix that with something delicious.</p>
            <Link href="/menu" className="btn-primary mt-6">Explore the menu</Link>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1.5fr_0.8fr]">
            <ul className="space-y-4">
              {items.map((item) => (
                <li key={item.key} className="flex gap-4 rounded-[2rem] border-[3px] border-chocolate bg-softwhite p-4 shadow-softsticker">
                  <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border-2 border-chocolate/15 bg-cream">
                    {item.image ? <Image src={item.image} alt="" fill sizes="96px" className="object-cover" /> : <span className="flex h-full items-center justify-center text-3xl">🌽</span>}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="font-display text-xl font-bold">{item.name}</h2>
                        <p className="text-xs text-chocolate/55">{item.flavorName} · {item.sizeName}{item.options.length ? ` · ${item.options.join(', ')}` : ''}</p>
                      </div>
                      <button type="button" onClick={() => removeItem(item.key)} aria-label="Remove item" className="text-chocolate/40 hover:text-flame"><Trash2 size={18} /></button>
                    </div>
                    {item.instructions && <p className="mt-2 text-xs italic text-chocolate/55">“{item.instructions}”</p>}
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center rounded-full border-2 border-chocolate/20">
                        <button type="button" onClick={() => updateQuantity(item.key, item.quantity - 1)} aria-label="Decrease" className="p-2"><Minus size={15} /></button>
                        <span className="w-7 text-center font-bold">{item.quantity}</span>
                        <button type="button" onClick={() => updateQuantity(item.key, item.quantity + 1)} aria-label="Increase" className="p-2"><Plus size={15} /></button>
                      </div>
                      <p className="font-display font-bold">{item.unitPrice === null ? 'Price to be set' : formatMoney(item.unitPrice * item.quantity)}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <aside className="lg:sticky lg:top-28 lg:self-start">
              <div className="rounded-[2.5rem] border-[3px] border-chocolate bg-sunshine p-6 shadow-sticker">
                <h2 className="font-display text-2xl font-bold">Order summary</h2>
                <div className="mt-5 flex justify-between text-sm"><span>Items ({totalItems})</span><span>{hasUnpriced ? '—' : formatMoney(subtotal)}</span></div>
                <div className="mt-2 flex justify-between text-sm"><span>Delivery</span><span>Calculated next</span></div>
                <div className="mt-2 flex justify-between text-sm"><span>Tax / discounts</span><span>Calculated next</span></div>
                <div className="mt-4 flex justify-between border-t-2 border-chocolate/20 pt-4 font-display text-xl font-bold"><span>Subtotal</span><span>{hasUnpriced ? '—' : formatMoney(subtotal)}</span></div>
                {hasUnpriced && <p className="mt-3 rounded-xl bg-white p-3 text-xs font-semibold text-flame">Some items have no confirmed price yet.</p>}
                <Link href={hasUnpriced ? '/menu' : '/checkout'} className={`btn-brown mt-5 w-full justify-center ${hasUnpriced ? 'pointer-events-none opacity-50' : ''}`}>
                  Checkout <ArrowRight size={17} />
                </Link>
                <Link href="/menu" className="mt-3 block text-center text-xs font-bold underline">Keep shopping</Link>
              </div>
            </aside>
          </div>
        )}
      </div>
    </>
  );
}
