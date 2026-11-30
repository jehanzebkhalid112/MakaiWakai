'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRef } from 'react';
import { ArrowLeft, ArrowRight, Eye, Plus, Star } from 'lucide-react';
import type { Product } from '@/lib/catalog';
import { formatMoney } from '@/lib/money';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';

const LABELS = ['FAN FAVORITE', 'CHEESY GOODNESS', 'SPICY PICK'];

export default function ProductRail({ products }: { products: Product[] }) {
  const rail = useRef<HTMLDivElement>(null);
  const { addItem } = useCart();
  const { notify } = useToast();

  const scroll = (direction: number) => rail.current?.scrollBy({ left: direction * 320, behavior: 'smooth' });

  if (!products.length) {
    return (
      <section className="bg-cream py-20">
        <div className="section-shell">
          <h2 className="font-display text-4xl font-bold">THE CROWD FAVORITES!</h2>
          <p className="mt-3 text-chocolate/60">Bestsellers will appear here once the business marks products as favorites.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="overflow-hidden bg-cream py-20">
      <div className="section-shell flex items-end justify-between gap-4">
        <div>
          <span className="sticker-label">Most loved</span>
          <h2 className="mt-4 font-display text-4xl font-bold sm:text-5xl">THE CROWD FAVORITES!</h2>
        </div>
        <div className="hidden gap-2 sm:flex">
          <button type="button" onClick={() => scroll(-1)} aria-label="Scroll left" className="flex h-11 w-11 items-center justify-center rounded-full border-[3px] border-chocolate bg-softwhite hover:bg-sunshine"><ArrowLeft size={18} /></button>
          <button type="button" onClick={() => scroll(1)} aria-label="Scroll right" className="flex h-11 w-11 items-center justify-center rounded-full border-[3px] border-chocolate bg-softwhite hover:bg-sunshine"><ArrowRight size={18} /></button>
        </div>
      </div>

      <div ref={rail} className="hide-scrollbar mt-8 flex snap-x gap-5 overflow-x-auto px-4 pb-4 sm:px-[max(1.5rem,calc((100vw-80rem)/2))]">
        {products.map((product, index) => {
          const canOrder = product.price_pkr !== null && product.is_available;
          return (
            <article key={product.id} className="w-[280px] shrink-0 snap-start overflow-hidden rounded-[2rem] border-[3px] border-chocolate bg-softwhite shadow-softsticker">
              <div className="relative h-48 bg-cheese/40">
                {product.image ? (
                  <Image src={product.image} alt={product.name} fill sizes="280px" className="object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-6xl">🌽</div>
                )}
                <span className="absolute left-3 top-3 rotate-[-4deg] rounded-full border-2 border-chocolate bg-sunshine px-2 py-1 text-[10px] font-black tracking-wide">
                  {LABELS[index % LABELS.length]}
                </span>
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-xl font-bold">{product.name}</h3>
                  <span className="flex items-center gap-1 text-xs font-bold"><Star size={13} fill="currentColor" /> Verified reviews only</span>
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-chocolate/60">{product.short_description}</p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="font-display text-lg font-bold">{product.price_pkr === null ? 'Price to be set' : formatMoney(product.price_pkr)}</span>
                  <Link href={`/products/${product.slug}`} aria-label={`Quick view ${product.name}`} className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-chocolate hover:bg-sunshine"><Eye size={16} /></Link>
                </div>
                <button
                  type="button"
                  disabled={!canOrder}
                  onClick={() => {
                    addItem({
                      productId: product.id,
                      slug: product.slug,
                      name: product.name,
                      image: product.image,
                      flavorName: product.flavor_name || '',
                      variantId: null,
                      sizeName: 'Standard',
                      optionValueIds: [],
                      options: [],
                      instructions: '',
                      quantity: 1,
                      unitPrice: product.price_pkr,
                    });
                    notify(`${product.name} added!`);
                  }}
                  className="btn-primary btn-small mt-4 w-full justify-center"
                >
                  <Plus size={15} /> Add to cart
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
