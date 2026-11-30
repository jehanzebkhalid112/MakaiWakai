'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { ArrowUpRight, Heart, Plus } from 'lucide-react';
import type { Flavor, Product, Variant, OptionGroup } from '@/lib/catalog';
import { formatMoney } from '@/lib/money';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';

export interface FlavorCardData {
  flavor: Flavor;
  product: Product | undefined;
  variants: Variant[];
  optionGroups: OptionGroup[];
}

const SHAPES = [
  'rounded-[2.5rem] rounded-tl-[6rem]',
  'rounded-[3rem] rounded-br-[6rem]',
  'rounded-[2.5rem] rounded-tr-[6rem]',
  'rounded-[3rem] rounded-bl-[6rem]',
  'rounded-[2.5rem] rounded-tl-[5rem]',
];

export default function FlavorShowcase({ items }: { items: FlavorCardData[] }) {
  const { addItem } = useCart();
  const { notify } = useToast();
  const [favorites, setFavorites] = useState<number[]>([]);

  const toggleFavorite = async (productId: number) => {
    const response = await fetch('/api/account/favorites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId }),
    });
    const json = await response.json();
    if (!response.ok) {
      notify(response.status === 401 ? 'Log in to save favorites.' : json.message || 'Could not save favorite.', 'error');
      return;
    }
    setFavorites((current) =>
      json.data.favorite ? [...current, productId] : current.filter((id) => id !== productId),
    );
    notify(json.data.favorite ? 'Added to favorites!' : 'Removed from favorites.', 'info');
  };

  return (
    <section id="flavors" className="relative overflow-hidden bg-softwhite py-20">
      <div className="pointer-events-none absolute -right-40 top-20 h-96 w-96 rounded-full bg-sunshine/20 blur-3xl" aria-hidden="true" />
      <div className="section-shell relative">
        <div className="mx-auto max-w-3xl text-center">
          <span className="sticker-label">Meet the crew</span>
          <h2 className="mt-4 font-display text-4xl font-bold leading-tight text-chocolate sm:text-5xl">
            SIX FLAVORS. SIX DIFFERENT PERSONALITIES.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-chocolate/65">
            Pick the mood that matches you. Every flavor has its own look, its own story and its own way of making a meal memorable.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map(({ flavor, product, variants, optionGroups }, index) => {
            const price = product?.price_pkr ?? null;
            const defaultVariant = variants[0] ?? null;
            const unavailable = !product || price === null || !product.is_available;
            const bg = flavor.colors?.bg || '#FFF1C9';

            return (
              <article
                key={flavor.id}
                className={`group relative flex flex-col overflow-hidden border-[3px] border-chocolate bg-white shadow-softsticker transition duration-300 hover:-translate-y-2 hover:shadow-sticker ${SHAPES[index % SHAPES.length]}`}
              >
                <div className="relative h-56 overflow-hidden" style={{ backgroundColor: bg }}>
                  {flavor.image ? (
                    <Image
                      src={flavor.image}
                      alt={`${flavor.name} flavor`}
                      fill
                      sizes="(max-width:768px) 100vw, 33vw"
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-7xl" style={{ backgroundColor: bg }}>🌶️</div>
                  )}
                  <span className="absolute left-3 top-3 rounded-full border-2 border-chocolate bg-softwhite px-3 py-1 font-display text-[11px] font-bold uppercase tracking-wider">
                    {flavor.tagline}
                  </span>
                  {product && (
                    <button
                      type="button"
                      onClick={() => toggleFavorite(product.id)}
                      aria-label={`Favorite ${flavor.name}`}
                      className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border-2 border-chocolate transition ${
                        favorites.includes(product.id) ? 'bg-flame text-white' : 'bg-softwhite hover:bg-sunshine'
                      }`}
                    >
                      <Heart size={16} fill={favorites.includes(product.id) ? 'currentColor' : 'none'} />
                    </button>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-2xl font-bold text-chocolate">{flavor.name}</h3>
                    <span className="shrink-0 rounded-full border-2 border-chocolate px-2 py-1 text-xs font-bold">
                      {price === null ? 'Price to be set' : formatMoney(price)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-chocolate/65">{flavor.description}</p>

                  <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-bold uppercase tracking-wide text-chocolate/60">
                    {variants.length > 0 ? (
                      variants.map((variant) => <span key={variant.id} className="rounded-full bg-cream px-2 py-1">{variant.name}</span>)
                    ) : (
                      <span className="rounded-full bg-cream px-2 py-1">Options set by admin</span>
                    )}
                  </div>

                  <div className="mt-auto flex gap-2 pt-5">
                    <button
                      type="button"
                      disabled={unavailable}
                      onClick={() => {
                        if (!product) return;
                        addItem({
                          productId: product.id,
                          slug: product.slug,
                          name: product.name,
                          image: product.image || flavor.image,
                          flavorName: flavor.name,
                          variantId: defaultVariant?.id ?? null,
                          sizeName: defaultVariant?.name || 'Standard',
                          optionValueIds: [],
                          options: [],
                          instructions: '',
                          quantity: 1,
                          unitPrice: price !== null && defaultVariant ? price + defaultVariant.price_delta_pkr : price,
                        });
                        notify(`${flavor.name} added to your bag!`);
                      }}
                      className="btn-primary btn-small flex-1 justify-center"
                    >
                      <Plus size={16} /> Add
                    </button>
                    {product ? (
                      <Link href={`/products/${product.slug}`} className="btn-outline btn-small justify-center" aria-label={`View ${flavor.name} details`}>
                        <ArrowUpRight size={16} />
                      </Link>
                    ) : (
                      <span className="btn-outline btn-small pointer-events-none justify-center opacity-50"><ArrowUpRight size={16} /></span>
                    )}
                  </div>
                  {optionGroups.length > 0 && <p className="mt-1 text-[11px] text-chocolate/50">Customizable</p>}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <div className="mt-12 flex justify-center px-4">
        <Link href="/build-your-bowl" className="btn-brown">BUILD YOUR OWN MAKAI <ArrowUpRight size={18} /></Link>
      </div>
    </section>
  );
}
