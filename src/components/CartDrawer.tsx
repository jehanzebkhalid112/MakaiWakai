'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { formatMoney } from '@/lib/money';

export default function CartDrawer() {
  const { items, isOpen, closeCart, removeItem, updateQuantity, subtotal, totalItems, hasUnpriced } = useCart();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[80] flex justify-end bg-chocolate/50 backdrop-blur-sm" onClick={closeCart} role="dialog" aria-modal="true" aria-label="Shopping cart">
      <aside
        onClick={(event) => event.stopPropagation()}
        className="animate-pop flex h-full w-full max-w-md flex-col border-l-[3px] border-chocolate bg-softwhite shadow-sticker"
      >
        <div className="flex items-center justify-between border-b-2 border-chocolate/15 px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag size={22} />
            <h2 className="font-display text-xl font-bold">Your Corn Bag</h2>
            <span className="rounded-full bg-sunshine px-2 py-0.5 text-xs font-bold">{totalItems}</span>
          </div>
          <button type="button" onClick={closeCart} aria-label="Close cart" className="rounded-full border-2 border-chocolate/20 p-1.5 hover:bg-cream">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <span className="text-6xl">🌽</span>
              <p className="mt-4 font-display text-xl font-bold">Your bag is feeling lonely!</p>
              <p className="mt-1 text-sm text-chocolate/60">Add something delicious to get the party started.</p>
              <Link href="/menu" onClick={closeCart} className="btn-primary mt-5">Explore Menu</Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <li key={item.key} className="flex gap-3 rounded-2xl border-2 border-chocolate/15 bg-white p-3">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 border-chocolate/15 bg-cream">
                    {item.image ? (
                      <Image src={item.image} alt="" fill sizes="80px" className="object-cover" />
                    ) : (
                      <span className="flex h-full items-center justify-center text-3xl">🌽</span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-display font-bold leading-tight">{item.name}</p>
                        <p className="text-xs text-chocolate/60">{item.sizeName}{item.options.length ? ` · ${item.options.join(', ')}` : ''}</p>
                      </div>
                      <button type="button" onClick={() => removeItem(item.key)} aria-label={`Remove ${item.name}`} className="text-chocolate/40 hover:text-flame">
                        <Trash2 size={16} />
                      </button>
                    </div>
                    {item.instructions && <p className="mt-1 text-[11px] italic text-chocolate/60">“{item.instructions}”</p>}
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center rounded-full border-2 border-chocolate/20">
                        <button type="button" onClick={() => updateQuantity(item.key, item.quantity - 1)} aria-label="Decrease quantity" className="p-1.5 hover:bg-cream"><Minus size={14} /></button>
                        <span className="w-6 text-center text-sm font-bold">{item.quantity}</span>
                        <button type="button" onClick={() => updateQuantity(item.key, item.quantity + 1)} aria-label="Increase quantity" className="p-1.5 hover:bg-cream"><Plus size={14} /></button>
                      </div>
                      <span className="font-display text-sm font-bold">
                        {item.unitPrice === null ? 'Price to be set' : formatMoney(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t-2 border-chocolate/15 bg-cream/50 px-5 py-4">
            {hasUnpriced && (
              <p className="mb-3 rounded-xl border-2 border-flame/40 bg-white p-3 text-xs font-semibold text-flame">
                Some items have no confirmed price yet. The business must set prices before checkout.
              </p>
            )}
            <div className="flex items-center justify-between font-display text-lg font-bold">
              <span>Subtotal</span>
              <span>{hasUnpriced ? '—' : formatMoney(subtotal)}</span>
            </div>
            <p className="mt-1 text-xs text-chocolate/55">Delivery and tax are calculated at checkout.</p>
            <Link
              href={hasUnpriced ? '/menu' : '/checkout'}
              onClick={closeCart}
              className={`btn-primary mt-4 w-full ${hasUnpriced ? 'pointer-events-none opacity-50' : ''}`}
            >
              Continue to Checkout
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
