'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import type { Category, Flavor, Product, Variant } from '@/lib/catalog';
import { formatMoney } from '@/lib/money';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';

type MenuProduct = Product & { variants: Variant[]; hasRequiredOptions: boolean };

export default function MenuExplorer({
  products,
  categories,
  flavors,
  initialQuery = '',
}: {
  products: MenuProduct[];
  categories: Category[];
  flavors: Flavor[];
  initialQuery?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState('');
  const [flavor, setFlavor] = useState('');
  const [sort, setSort] = useState('featured');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [onlyBestsellers, setOnlyBestsellers] = useState(false);
  const [maxPrice, setMaxPrice] = useState('');
  const { addItem } = useCart();
  const { notify } = useToast();

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    let result = products.filter((product) => {
      if (q && !`${product.name} ${product.short_description || ''} ${product.flavor_name || ''}`.toLowerCase().includes(q)) return false;
      if (category && product.category_id !== Number(category)) return false;
      if (flavor && product.flavor_id !== Number(flavor)) return false;
      if (onlyAvailable && !product.is_available) return false;
      if (onlyBestsellers && !product.is_bestseller) return false;
      if (maxPrice && product.price_pkr !== null && product.price_pkr > Number(maxPrice)) return false;
      return true;
    });
    if (sort === 'price_asc') result = [...result].sort((a, b) => (a.price_pkr ?? Infinity) - (b.price_pkr ?? Infinity));
    if (sort === 'price_desc') result = [...result].sort((a, b) => (b.price_pkr ?? -1) - (a.price_pkr ?? -1));
    if (sort === 'name') result = [...result].sort((a, b) => a.name.localeCompare(b.name));
    return result;
  }, [products, query, category, flavor, sort, onlyAvailable, onlyBestsellers, maxPrice]);

  useEffect(() => setQuery(initialQuery), [initialQuery]);

  return (
    <div className="section-shell py-14">
      <div className="sticky top-24 z-30 mb-10 rounded-[2rem] border-[3px] border-chocolate bg-softwhite/95 p-4 shadow-softsticker backdrop-blur">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-chocolate/40" size={18} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search flavors, products..." className="field pl-11" aria-label="Search menu" />
          </div>
          <div className="flex items-center gap-2 text-sm font-bold text-chocolate/60"><SlidersHorizontal size={16} /> Filters</div>
          <select value={category} onChange={(event) => setCategory(event.target.value)} className="field lg:w-44" aria-label="Filter by category">
            <option value="">All categories</option>
            {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
          <select value={flavor} onChange={(event) => setFlavor(event.target.value)} className="field lg:w-44" aria-label="Filter by flavor">
            <option value="">All flavors</option>
            {flavors.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
          <select value={sort} onChange={(event) => setSort(event.target.value)} className="field lg:w-44" aria-label="Sort products">
            <option value="featured">Featured</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
            <option value="name">Name A-Z</option>
          </select>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-bold text-chocolate/70">
          <label className="flex items-center gap-1.5"><input type="checkbox" checked={onlyAvailable} onChange={(event) => setOnlyAvailable(event.target.checked)} /> Available now</label>
          <label className="flex items-center gap-1.5"><input type="checkbox" checked={onlyBestsellers} onChange={(event) => setOnlyBestsellers(event.target.checked)} /> Bestsellers</label>
          <label className="flex items-center gap-1.5">Max price <input type="number" min="0" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} className="w-24 rounded-lg border-2 border-chocolate/20 px-2 py-1" /></label>
          <button type="button" onClick={() => { setQuery(''); setCategory(''); setFlavor(''); setSort('featured'); setOnlyAvailable(false); setOnlyBestsellers(false); setMaxPrice(''); }} className="underline">Reset</button>
        </div>
      </div>

      <p className="mb-5 text-sm font-bold text-chocolate/60">{filtered.length} product{filtered.length === 1 ? '' : 's'} found</p>

      {filtered.length === 0 ? (
        <div className="rounded-[2rem] border-[3px] border-dashed border-chocolate bg-cream/50 p-10 text-center">
          <span className="text-5xl">🔍</span>
          <p className="mt-3 font-display text-2xl font-bold">Nothing matching that</p>
          <p className="mt-1 text-sm text-chocolate/60">Try clearing a filter or searching for another flavor.</p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((product) => {
            const canOrder = product.price_pkr !== null && product.is_available;
            return (
              <article key={product.id} className="flex flex-col overflow-hidden rounded-[2rem] border-[3px] border-chocolate bg-softwhite shadow-softsticker transition hover:-translate-y-1.5 hover:shadow-sticker">
                <Link href={`/products/${product.slug}`} className="relative block h-48 overflow-hidden bg-cheese/30">
                  {product.image ? (
                    <Image src={product.image} alt={product.name} fill sizes="(max-width:640px) 100vw, 25vw" className="object-cover transition hover:scale-105" />
                  ) : <span className="flex h-full items-center justify-center text-6xl">🌽</span>}
                  {product.is_bestseller ? <span className="absolute left-3 top-3 sticker-label">Best seller</span> : null}
                  {!product.is_available ? <span className="absolute right-3 top-3 rounded-full bg-flame px-2 py-1 text-[10px] font-bold text-white">Unavailable</span> : null}
                </Link>
                <div className="flex flex-1 flex-col p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-chocolate/50">{product.flavor_name || product.category_name || 'Makai Wakai'}</p>
                  <h3 className="mt-1 font-display text-xl font-bold">{product.name}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-chocolate/60">{product.short_description}</p>
                  <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                    <span className="font-display font-bold">{product.price_pkr === null ? 'Price to be set' : formatMoney(product.price_pkr)}</span>
                    <Link href={`/products/${product.slug}`} className="btn-outline btn-small">Details</Link>
                  </div>
                  {product.hasRequiredOptions ? (
                    <Link href={`/products/${product.slug}`} className="btn-primary btn-small mt-3 w-full justify-center">
                      Customize
                    </Link>
                  ) : (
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
                          variantId: product.variants[0]?.id ?? null,
                          sizeName: product.variants[0]?.name || 'Standard',
                          optionValueIds: [],
                          options: [],
                          instructions: '',
                          quantity: 1,
                          unitPrice: product.price_pkr !== null
                            ? product.price_pkr + (product.variants[0]?.price_delta_pkr || 0)
                            : null,
                        });
                        notify(`${product.name} added!`);
                      }}
                      className="btn-primary btn-small mt-3 w-full justify-center"
                    >
                      Add to cart
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
