'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { CheckCircle2, LockKeyhole, Truck } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useSettings } from '@/context/SettingsContext';
import { useToast } from '@/context/ToastContext';
import PageHero from '@/components/PageHero';
import { formatMoney } from '@/lib/money';

const METHOD_LABELS: Record<string, string> = {
  cash_on_delivery: 'Cash on Delivery',
  bank_transfer: 'Bank Transfer',
  easypaisa: 'Easypaisa',
  jazzcash: 'JazzCash',
  card: 'Online Card Payment',
};

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, clearCart } = useCart();
  const { settings } = useSettings();
  const { notify } = useToast();
  const orderType = 'delivery' as const;
  const [form, setForm] = useState({
    name: '', phone: '', email: '', city: 'Islamabad', area: '', street: '', house: '', instructions: '', notes: '',
    couponCode: '', paymentMethod: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const enabledMethods = Object.entries(settings.payment_methods || {})
    .filter(([key, enabled]) => enabled && key !== 'cash_on_pickup')
    .map(([key]) => key);

  useEffect(() => {
    if (enabledMethods.length && !form.paymentMethod) {
      setForm((current) => ({ ...current, paymentMethod: enabledMethods[0] }));
    }
    fetch('/api/account/profile', { cache: 'no-store' })
      .then((response) => response.json())
      .then((json) => {
        if (json.ok && json.data?.user) {
          setForm((current) => ({
            ...current,
            name: current.name || json.data.user.name || '',
            phone: current.phone || json.data.user.phone || '',
            email: current.email || json.data.user.email || '',
          }));
        }
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    if (items.length === 0) { setError('Your cart is empty.'); return; }
    if (!form.paymentMethod) { setError('Choose a payment method.'); return; }

    setLoading(true);
    const idempotencyKey = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: items.map((item) => ({
          productId: item.productId,
          variantId: item.variantId,
          optionValueIds: item.optionValueIds,
          quantity: item.quantity,
          instructions: item.instructions,
          customLabel: item.customLabel,
          spice: item.spice,
        })),
        customer: { name: form.name, phone: form.phone, email: form.email },
        orderType,
        address: { city: form.city, area: form.area, street: form.street, house: form.house, instructions: form.instructions },
        paymentMethod: form.paymentMethod,
        couponCode: form.couponCode || undefined,
        notes: form.notes || undefined,
        idempotencyKey,
      }),
    });
    const json = await response.json();
    setLoading(false);
    if (!response.ok) {
      setError(json.message || 'We could not place your order.');
      notify(json.message || 'Order failed.', 'error');
      return;
    }
    clearCart();
    router.push(`/order/${json.data.orderNumber}?new=1`);
  };

  if (items.length === 0) {
    return (
      <>
        <PageHero eyebrow="Checkout" title="NOTHING TO CHECK OUT YET" crumbs={[{ label: 'Checkout' }]} />
        <div className="section-shell py-16 text-center">
          <p className="text-chocolate/60">Your cart is empty.</p>
          <Link href="/menu" className="btn-primary mt-5">Browse the menu</Link>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHero eyebrow="Final step" title="CHECKOUT" description="Add your delivery details, then place your order." crumbs={[{ label: 'Cart', href: '/cart' }, { label: 'Checkout' }]} />
      <form onSubmit={submit} className="section-shell grid gap-8 py-12 lg:grid-cols-[1.4fr_0.8fr]">
        <div className="space-y-6">
          <section className="rounded-[2rem] border-[3px] border-chocolate bg-softwhite p-5 shadow-softsticker sm:p-6">
            <h2 className="font-display text-2xl font-bold">1. How would you like your order?</h2>
            <div className="mt-4 rounded-2xl border-[3px] border-chocolate bg-sunshine p-4 shadow-hard">
              <Truck size={22} /> <span className="mt-2 block font-display font-bold">Home Delivery</span>
              <span className="text-xs text-chocolate/60">Free delivery in Islamabad.</span>
            </div>
          </section>

          <section className="rounded-[2rem] border-[3px] border-chocolate bg-softwhite p-5 shadow-softsticker sm:p-6">
            <h2 className="font-display text-2xl font-bold">2. Your details</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div><label className="label">Full name *</label><input required value={form.name} onChange={(event) => set('name', event.target.value)} className="field" /></div>
              <div><label className="label">Phone *</label><input required value={form.phone} onChange={(event) => set('phone', event.target.value)} className="field" /></div>
              <div className="sm:col-span-2"><label className="label">Email *</label><input required type="email" value={form.email} onChange={(event) => set('email', event.target.value)} className="field" /></div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">City</label>
                <select required value={form.city} onChange={(event) => set('city', event.target.value)} className="field">
                  <option value="Islamabad">Islamabad</option>
                </select>
              </div>
              <div><label className="label">Area</label><input value={form.area} onChange={(event) => set('area', event.target.value)} className="field" /></div>
              <div><label className="label">Street</label><input value={form.street} onChange={(event) => set('street', event.target.value)} className="field" /></div>
              <div><label className="label">House / flat number</label><input value={form.house} onChange={(event) => set('house', event.target.value)} className="field" /></div>
              <div className="sm:col-span-2"><label className="label">Delivery instructions</label><textarea rows={2} value={form.instructions} onChange={(event) => set('instructions', event.target.value)} className="field" /></div>
            </div>
            <div className="mt-5"><label className="label">Order notes</label><textarea rows={2} value={form.notes} onChange={(event) => set('notes', event.target.value)} className="field" /></div>
          </section>

          <section className="rounded-[2rem] border-[3px] border-chocolate bg-softwhite p-5 shadow-softsticker sm:p-6">
            <h2 className="font-display text-2xl font-bold">3. Payment</h2>
            <p className="mt-1 text-xs text-chocolate/60">{settings.online_payment_note}</p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {enabledMethods.map((key) => (
                <label key={key} className={`flex cursor-pointer items-center gap-2 rounded-2xl border-2 p-3 text-sm font-bold ${form.paymentMethod === key ? 'border-chocolate bg-sunshine' : 'border-chocolate/15 bg-cream/40'}`}>
                  <input type="radio" name="payment" checked={form.paymentMethod === key} onChange={() => set('paymentMethod', key)} />
                  {METHOD_LABELS[key] || key}
                </label>
              ))}
            </div>
            {enabledMethods.length === 0 && <p className="mt-4 rounded-xl bg-flame/10 p-3 text-sm font-semibold text-flame">No payment methods are enabled. Please contact the business.</p>}
          </section>
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-[2.5rem] border-[3px] border-chocolate bg-sunshine p-6 shadow-sticker">
            <h2 className="font-display text-2xl font-bold">Your order</h2>
            <ul className="mt-4 space-y-2 text-sm">
              {items.map((item) => (
                <li key={item.key} className="flex justify-between gap-3">
                  <span className="min-w-0 flex-1 truncate">{item.quantity} × {item.name}</span>
                  <span className="font-bold">{item.unitPrice === null ? '—' : formatMoney(item.unitPrice * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-center justify-between border-t-2 border-chocolate/20 pt-4 font-display text-xl font-bold">
              <span>Subtotal</span><span>{formatMoney(subtotal)}</span>
            </div>
            <p className="mt-1 text-xs text-chocolate/55">Delivery fee, discounts and tax are calculated securely on the server.</p>
            <div className="mt-4">
              <label className="label">Coupon code</label>
              <input value={form.couponCode} onChange={(event) => set('couponCode', event.target.value.toUpperCase())} placeholder="Have a code?" className="field" />
            </div>
            {error && <p className="mt-4 rounded-xl border-2 border-flame bg-white p-3 text-sm font-semibold text-flame">{error}</p>}
            <button type="submit" disabled={loading || !enabledMethods.length} className="btn-brown mt-5 w-full justify-center disabled:opacity-50">
              {loading ? 'Placing order...' : `Place order · ${formatMoney(subtotal)}`}
            </button>
            <p className="mt-3 flex items-center justify-center gap-1 text-[11px] font-semibold text-chocolate/55"><LockKeyhole size={12} /> Prices are verified on the server before saving.</p>
            <p className="mt-1 flex items-center justify-center gap-1 text-[11px] text-chocolate/55"><CheckCircle2 size={12} /> Guest checkout is available — no account needed.</p>
          </div>
        </aside>
      </form>
    </>
  );
}
