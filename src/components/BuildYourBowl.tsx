'use client';

import Image from 'next/image';
import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ChefHat, Plus } from 'lucide-react';
import type { OptionGroup, Product, Variant } from '@/lib/catalog';
import { formatMoney } from '@/lib/money';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';

export interface BowlProduct extends Product {
  variants: Variant[];
  optionGroups: OptionGroup[];
}

const STEP_LABELS = ['Base', 'Flavor', 'Options', 'Extras', 'Spice', 'Review'];

export default function BuildYourBowl({ products }: { products: BowlProduct[] }) {
  const [step, setStep] = useState(0);
  const [productId, setProductId] = useState<number | null>(null);
  const [variantId, setVariantId] = useState<number | null>(null);
  const [options, setOptions] = useState<number[]>([]);
  const [spice, setSpice] = useState('');
  const [quantity, setQuantity] = useState(1);
  const { addItem } = useCart();
  const { notify } = useToast();

  const product = products.find((item) => item.id === productId);
  const variant = product?.variants.find((item) => item.id === variantId);
  const selectedValues = product?.optionGroups.flatMap((group) => group.values.filter((value) => options.includes(value.id))) || [];
  const price = product?.price_pkr === null || !product ? null
    : product.price_pkr + (variant?.price_delta_pkr || 0) + selectedValues.reduce((sum, value) => sum + (value.price_delta_pkr || 0), 0);

  const hasSpice = Boolean(product?.spice_level);
  const steps = hasSpice ? STEP_LABELS : STEP_LABELS.filter((label) => label !== 'Spice');
  const currentStep = steps[step];

  const canNext = useMemo(() => {
    if (currentStep === 'Base') return Boolean(product);
    if (currentStep === 'Flavor') return Boolean(variant) || (product?.variants.length || 0) === 0;
    return true;
  }, [currentStep, product, variant]);

  const chooseProduct = (id: number) => {
    const next = products.find((item) => item.id === id);
    setProductId(id);
    setVariantId(next?.variants[0]?.id ?? null);
    setOptions([]);
    setSpice('');
  };

  const toggleOption = (id: number, max: number, groupId: number) => {
    const group = product?.optionGroups.find((item) => item.id === groupId);
    const groupIds = group?.values.map((value) => value.id) || [];
    setOptions((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id);
      const inGroup = current.filter((item) => groupIds.includes(item));
      if (inGroup.length >= max) {
        notify(`Only ${max} selection(s) allowed for ${group?.name}.`, 'info');
        return current;
      }
      return [...current, id];
    });
  };

  const addToCart = () => {
    if (!product || price === null) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      name: `Custom ${product.name}`,
      image: product.image,
      flavorName: product.flavor_name || '',
      variantId: variant?.id ?? null,
      sizeName: variant?.name || 'Standard',
      optionValueIds: options,
      options: [...selectedValues.map((value) => value.name), ...(spice ? [`Spice: ${spice}`] : [])],
      customLabel: `Custom ${product.name}`,
      spice,
      instructions: '',
      quantity,
      unitPrice: price,
    });
    notify('Your custom bowl is in the bag!');
  };

  return (
    <div className="section-shell py-14">
      <div className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="rounded-[2.5rem] border-[3px] border-chocolate bg-softwhite p-5 shadow-softsticker sm:p-8">
          <ol className="mb-8 flex flex-wrap gap-2">
            {steps.map((label, index) => (
              <li key={label}>
                <button
                  type="button"
                  onClick={() => setStep(index)}
                  className={`flex items-center gap-2 rounded-full border-2 px-3 py-1.5 text-xs font-bold transition ${index === step ? 'border-chocolate bg-sunshine' : index < step ? 'border-chocolate bg-cream' : 'border-chocolate/15'}`}
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-chocolate text-[10px] text-cream">{index < step ? <Check size={12} /> : index + 1}</span>
                  {label}
                </button>
              </li>
            ))}
          </ol>

          <div className="min-h-[330px]">
            {currentStep === 'Base' && (
              <div>
                <h2 className="font-display text-2xl font-bold">1. Choose your base product</h2>
                <p className="mt-1 text-sm text-chocolate/60">Only products enabled by the business are shown.</p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {products.map((item) => (
                    <button key={item.id} type="button" onClick={() => chooseProduct(item.id)} className={`flex items-center gap-3 rounded-2xl border-[3px] p-3 text-left transition ${productId === item.id ? 'border-chocolate bg-sunshine shadow-hard' : 'border-chocolate/15 bg-cream/40 hover:border-chocolate'}`}>
                      <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border-2 border-chocolate bg-white">
                        {item.image ? <Image src={item.image} alt="" fill sizes="56px" className="object-cover" /> : <span className="flex h-full items-center justify-center">🌽</span>}
                      </span>
                      <span>
                        <span className="block font-display font-bold">{item.name}</span>
                        <span className="text-xs text-chocolate/55">{item.price_pkr === null ? 'Price to be set' : formatMoney(item.price_pkr)}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {currentStep === 'Flavor' && (
              <div>
                <h2 className="font-display text-2xl font-bold">2. Choose your flavor / size</h2>
                {!product ? <p className="mt-4 text-chocolate/60">Go back and choose a base first.</p> : (
                  <>
                    <p className="mt-1 text-sm text-chocolate/60">Flavor: <strong>{product.flavor_name || product.name}</strong></p>
                    <div className="mt-5 flex flex-wrap gap-2">
                      {product.variants.map((item) => (
                        <button key={item.id} type="button" onClick={() => setVariantId(item.id)} className={`pill-nav ${variantId === item.id ? 'bg-sunshine' : ''}`}>
                          {item.name}{item.price_delta_pkr ? ` (+${item.price_delta_pkr})` : ''}
                        </button>
                      ))}
                      {product.variants.length === 0 && <span className="text-sm text-chocolate/60">No sizes configured for this product.</span>}
                    </div>
                  </>
                )}
              </div>
            )}

            {(currentStep === 'Options' || currentStep === 'Extras') && (
              <div>
                <h2 className="font-display text-2xl font-bold">{currentStep === 'Options' ? '3. Select your toppings' : '4. Choose available extras'}</h2>
                {!product ? <p className="mt-4 text-chocolate/60">Choose a base first.</p> : (
                  <div className="mt-5 space-y-5">
                    {product.optionGroups.length === 0 && <p className="rounded-2xl border-2 border-dashed border-chocolate/20 p-4 text-sm text-chocolate/60">No options have been configured for this product yet.</p>}
                    {product.optionGroups.map((group) => (
                      <div key={group.id}>
                        <p className="label">{group.name}{group.is_required ? ' *' : ''}</p>
                        <div className="flex flex-wrap gap-2">
                          {group.values.map((value) => (
                            <button key={value.id} type="button" onClick={() => toggleOption(value.id, group.max_selections, group.id)} className={`pill-nav ${options.includes(value.id) ? 'bg-sunshine' : ''}`}>
                              {value.name}{value.price_delta_pkr ? ` (+${value.price_delta_pkr})` : ''}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {currentStep === 'Spice' && (
              <div>
                <h2 className="font-display text-2xl font-bold">5. Choose spice level</h2>
                <p className="mt-1 text-sm text-chocolate/60">Available because this product has a confirmed spice option.</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {(product?.spice_level || '').split(',').map((level) => level.trim()).filter(Boolean).map((level) => (
                    <button key={level} type="button" onClick={() => setSpice(level)} className={`pill-nav ${spice === level ? 'bg-sunshine' : ''}`}>{level}</button>
                  ))}
                </div>
              </div>
            )}

            {currentStep === 'Review' && (
              <div>
                <h2 className="font-display text-2xl font-bold">6. Review your creation</h2>
                {!product ? <p className="mt-4 text-chocolate/60">Choose a base first.</p> : (
                  <div className="mt-5 rounded-2xl border-[3px] border-chocolate bg-cream/50 p-5">
                    <p><strong>Base:</strong> {product.name}</p>
                    <p className="mt-1"><strong>Flavor:</strong> {product.flavor_name || product.name}</p>
                    <p className="mt-1"><strong>Size:</strong> {variant?.name || 'Standard'}</p>
                    <p className="mt-1"><strong>Options:</strong> {selectedValues.length ? selectedValues.map((value) => value.name).join(', ') : 'None selected'}</p>
                    {spice && <p className="mt-1"><strong>Spice:</strong> {spice}</p>}
                    <p className="mt-3 font-display text-xl font-bold">Total: {price === null ? 'Price to be set' : formatMoney(price * quantity)}</p>
                    <div className="mt-4 flex items-center gap-3">
                      <span className="text-sm font-bold">Quantity</span>
                      <select value={quantity} onChange={(event) => setQuantity(Number(event.target.value))} className="field w-20">
                        {Array.from({ length: 10 }).map((_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
                      </select>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="mt-8 flex items-center justify-between gap-3">
            <button type="button" onClick={() => setStep((value) => Math.max(0, value - 1))} disabled={step === 0} className="btn-outline btn-small"><ArrowLeft size={16} /> Back</button>
            {step < steps.length - 1 ? (
              <button type="button" onClick={() => setStep((value) => value + 1)} disabled={!canNext} className="btn-primary btn-small">Next <ArrowRight size={16} /></button>
            ) : (
              <button type="button" onClick={addToCart} disabled={!product || price === null} className="btn-primary btn-small"><Plus size={16} /> Add to cart</button>
            )}
          </div>
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="overflow-hidden rounded-[2.5rem] border-[3px] border-chocolate bg-sunshine shadow-sticker">
            <div className="relative flex h-56 items-center justify-center bg-cream/60">
              {product?.image ? <Image src={product.image} alt="Your custom bowl preview" fill sizes="400px" className="object-cover" /> : <span className="text-7xl">🥣</span>}
              <span className="absolute left-3 top-3 sticker-label">Live preview</span>
            </div>
            <div className="p-5">
              <ChefHat className="mb-2" size={28} />
              <p className="font-display text-xl font-bold">{product ? `Custom ${product.name}` : 'Your bowl awaits'}</p>
              <p className="mt-1 text-sm text-chocolate/65">{variant?.name || 'Choose a size'}</p>
              {selectedValues.length > 0 && <p className="mt-2 text-xs font-semibold">{selectedValues.map((value) => value.name).join(' · ')}</p>}
              <div className="mt-4 flex items-center justify-between border-t-2 border-chocolate/20 pt-4">
                <span className="font-bold">Estimated total</span>
                <span className="font-display text-xl font-bold">{price === null ? 'Price to be set' : formatMoney(price * quantity)}</span>
              </div>
              <p className="mt-3 text-[11px] text-chocolate/55">Final price is recalculated from the database at checkout.</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
