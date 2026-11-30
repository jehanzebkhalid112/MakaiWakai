'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { Eye, Heart, Minus, Plus, Star } from 'lucide-react';
import type { OptionGroup, Product, Variant } from '@/lib/catalog';
import { formatMoney } from '@/lib/money';
import { formatDate } from '@/lib/dates';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';

interface ReviewItem {
  id: number;
  display_name: string;
  rating: number;
  title: string | null;
  body: string;
  created_at: string;
}

export default function ProductDetail({
  product,
  variants,
  optionGroups,
  reviews,
  related,
}: {
  product: Product;
  variants: Variant[];
  optionGroups: OptionGroup[];
  reviews: ReviewItem[];
  related: Product[];
}) {
  const [variantId, setVariantId] = useState<number | null>(variants[0]?.id ?? null);
  const [selectedOptions, setSelectedOptions] = useState<number[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [instructions, setInstructions] = useState('');
  const [zoom, setZoom] = useState(false);
  const [activeImage, setActiveImage] = useState(product.image || product.gallery[0] || '');
  const { addItem } = useCart();
  const { notify } = useToast();

  const variant = variants.find((item) => item.id === variantId);
  const selectedValues = optionGroups.flatMap((group) => group.values.filter((value) => selectedOptions.includes(value.id)));
  const unitPrice = product.price_pkr === null
    ? null
    : product.price_pkr + (variant?.price_delta_pkr || 0) + selectedValues.reduce((sum, value) => sum + (value.price_delta_pkr || 0), 0);

  const toggleOption = (id: number, max: number, groupId: number) => {
    setSelectedOptions((current) => {
      const inGroup = optionGroups.find((group) => group.id === groupId)?.values.map((value) => value.id) || [];
      const groupSelection = current.filter((selected) => inGroup.includes(selected));
      if (current.includes(id)) return current.filter((selected) => selected !== id);
      if (groupSelection.length >= max) {
        notify(`You can only choose ${max} from this group.`, 'info');
        return current;
      }
      return [...current, id];
    });
  };

  const canAdd = product.is_available && product.price_pkr !== null;

  return (
    <div className="section-shell py-12">
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-chocolate/50">
        <Link href="/" className="hover:text-chocolate">Home</Link><span>/</span>
        <Link href="/menu" className="hover:text-chocolate">Menu</Link><span>/</span>
        <span>{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[1fr_1fr]">
        <div>
          <div
            data-zoom={zoom}
            onClick={() => setZoom((value) => !value)}
            className="zoom-frame relative aspect-square overflow-hidden rounded-[2.5rem] border-[3px] border-chocolate bg-cream shadow-softsticker"
          >
            {activeImage ? (
              <Image src={activeImage} alt={product.name} fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" priority />
            ) : (
              <div className="flex h-full items-center justify-center text-8xl">🌽</div>
            )}
            <span className="absolute bottom-4 right-4 flex items-center gap-1 rounded-full border-2 border-chocolate bg-softwhite px-3 py-1.5 text-xs font-bold">
              <Eye size={14} /> {zoom ? 'Click to zoom out' : 'Click to zoom'}
            </span>
          </div>
          {product.gallery.length > 1 && (
            <div className="mt-4 flex gap-3 overflow-x-auto">
              {product.gallery.map((image, index) => (
                <button key={image + index} type="button" onClick={() => setActiveImage(image)} className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 ${activeImage === image ? 'border-chocolate' : 'border-chocolate/20'}`}>
                  <Image src={image} alt="" fill sizes="80px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <span className="sticker-label">{product.flavor_name || product.category_name || 'Makai Wakai'}</span>
          <h1 className="mt-4 font-display text-4xl font-bold sm:text-5xl">{product.name}</h1>
          <p className="mt-3 text-lg font-bold text-flame">{formatMoney(unitPrice)}</p>
          <p className="mt-4 text-chocolate/70">{product.description || product.short_description}</p>

          {variants.length > 0 && (
            <fieldset className="mt-7">
              <legend className="label">Choose size</legend>
              <div className="flex flex-wrap gap-2">
                {variants.map((item) => (
                  <button key={item.id} type="button" onClick={() => setVariantId(item.id)} className={`pill-nav ${variantId === item.id ? 'bg-sunshine' : ''}`}>
                    {item.name}{item.price_delta_pkr ? ` (+${item.price_delta_pkr})` : ''}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {optionGroups.map((group) => (
            <fieldset key={group.id} className="mt-6">
              <legend className="label">{group.name}{group.is_required ? ' *' : ''}</legend>
              <div className="flex flex-wrap gap-2">
                {group.values.map((value) => (
                  <button
                    key={value.id}
                    type="button"
                    onClick={() => toggleOption(value.id, group.max_selections, group.id)}
                    className={`pill-nav ${selectedOptions.includes(value.id) ? 'bg-sunshine' : ''}`}
                  >
                    {value.name}{value.price_delta_pkr ? ` (+${value.price_delta_pkr})` : ''}
                  </button>
                ))}
                {group.values.length === 0 && <span className="text-sm text-chocolate/50">No options configured yet.</span>}
              </div>
            </fieldset>
          ))}

          <div className="mt-6">
            <label className="label" htmlFor="instructions">Special instructions</label>
            <textarea id="instructions" value={instructions} onChange={(event) => setInstructions(event.target.value)} maxLength={500} rows={3} placeholder="Anything we should know?" className="field" />
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-full border-[3px] border-chocolate bg-softwhite">
              <button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))} aria-label="Decrease quantity" className="p-3 hover:bg-cream"><Minus size={16} /></button>
              <span className="w-8 text-center font-display font-bold">{quantity}</span>
              <button type="button" onClick={() => setQuantity((value) => Math.min(30, value + 1))} aria-label="Increase quantity" className="p-3 hover:bg-cream"><Plus size={16} /></button>
            </div>
            <button
              type="button"
              disabled={!canAdd}
              onClick={() => {
                if (!product.price_pkr) return;
                addItem({
                  productId: product.id,
                  slug: product.slug,
                  name: product.name,
                  image: activeImage,
                  flavorName: product.flavor_name || '',
                  variantId,
                  sizeName: variant?.name || 'Standard',
                  optionValueIds: selectedOptions,
                  options: selectedValues.map((value) => value.name),
                  instructions,
                  quantity,
                  unitPrice,
                });
                notify(`${product.name} added to your bag!`);
              }}
              className="btn-primary flex-1 justify-center"
            >
              Add {quantity} to cart
            </button>
          </div>
          {!canAdd && <p className="mt-2 text-xs font-semibold text-flame">This product needs a confirmed price before it can be ordered.</p>}

          {(product.ingredients || product.allergens || product.nutrition || product.spice_level) && (
            <div className="mt-8 rounded-[2rem] border-[3px] border-chocolate bg-cream/60 p-5 text-sm">
              {product.spice_level && <p><strong>Spice level:</strong> {product.spice_level}</p>}
              {product.ingredients && <p className="mt-1"><strong>Ingredients:</strong> {product.ingredients}</p>}
              {product.allergens && <p className="mt-1"><strong>Allergens:</strong> {product.allergens}</p>}
              {product.nutrition && <p className="mt-1"><strong>Nutrition:</strong> {product.nutrition}</p>}
            </div>
          )}
        </div>
      </div>

      <section className="mt-16">
        <h2 className="font-display text-3xl font-bold">Customer reviews</h2>
        {reviews.length === 0 ? (
          <p className="mt-3 rounded-2xl border-2 border-dashed border-chocolate/25 p-5 text-sm text-chocolate/60">
            No verified reviews yet. Customers who receive this product can submit a review from their account.
          </p>
        ) : (
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {reviews.map((review) => (
              <article key={review.id} className="rounded-2xl border-[3px] border-chocolate bg-softwhite p-5 shadow-softsticker">
                <div className="flex gap-1 text-sunshine">{Array.from({ length: review.rating }).map((_, i) => <Star key={i} size={15} fill="currentColor" />)}</div>
                <p className="mt-2 font-display font-bold">{review.title || review.display_name}</p>
                <p className="mt-1 text-sm text-chocolate/65">{review.body}</p>
                <p className="mt-3 text-xs text-chocolate/50">{review.display_name} · {formatDate(review.created_at)}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="font-display text-3xl font-bold">You might also like</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <Link key={item.id} href={`/products/${item.slug}`} className="overflow-hidden rounded-2xl border-[3px] border-chocolate bg-softwhite shadow-softsticker transition hover:-translate-y-1">
                <div className="relative h-36 bg-cream">
                  {item.image ? <Image src={item.image} alt={item.name} fill sizes="25vw" className="object-cover" /> : <span className="flex h-full items-center justify-center text-4xl">🌽</span>}
                </div>
                <div className="p-3">
                  <p className="font-display font-bold">{item.name}</p>
                  <p className="text-xs text-chocolate/60">{item.price_pkr === null ? 'Price to be set' : formatMoney(item.price_pkr)}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
