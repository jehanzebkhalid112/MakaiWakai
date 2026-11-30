'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Heart, LogOut, MapPin, Package, Plus, Star, Trash2, UserRound } from 'lucide-react';
import PageHero from '@/components/PageHero';
import { formatMoney } from '@/lib/money';
import { formatDate, formatDateTime } from '@/lib/dates';

type Tab = 'profile' | 'orders' | 'addresses' | 'favorites' | 'reviews';

interface ProfileUser { id: number; name: string; email: string; phone: string | null; created_at: string }
interface Address { id: number; label: string; full_name: string; phone: string; address_line1: string; address_line2: string | null; city: string; area: string | null; postal_code: string | null; is_default: number }
interface Order { id: number; order_number: string; status: string; payment_status: string; total: number; currency: string; created_at: string; order_type: string }
interface Favorite { id: number; slug: string; name: string; image: string | null; price_pkr: number | null; short_description: string | null }
interface ReviewEligibility { product_id: number; product_name: string | null; product_slug: string | null; order_number: string; created_at: string; review_id: number | null; review_status: string | null; rating: number | null; body: string | null }

const TABS: { key: Tab; label: string; icon: typeof UserRound }[] = [
  { key: 'profile', label: 'Profile', icon: UserRound },
  { key: 'orders', label: 'Orders', icon: Package },
  { key: 'addresses', label: 'Addresses', icon: MapPin },
  { key: 'favorites', label: 'Favorites', icon: Heart },
  { key: 'reviews', label: 'Reviews', icon: Star },
];

export default function AccountDashboard() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('profile');
  const [loading, setLoading] = useState(true);
  const [signedIn, setSignedIn] = useState(false);
  const [user, setUser] = useState<ProfileUser | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [reviews, setReviews] = useState<ReviewEligibility[]>([]);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [profile, setProfile] = useState({ name: '', phone: '' });
  const [address, setAddress] = useState({ label: 'Home', fullName: '', phone: '', line1: '', line2: '', city: '', area: '', postalCode: '', isDefault: false });
  const [reviewForm, setReviewForm] = useState<{ productId: number; rating: number; title: string; body: string } | null>(null);

  const request = async (path: string, options?: RequestInit) => {
    const response = await fetch(path, { cache: 'no-store', ...options });
    const json = await response.json().catch(() => ({ ok: false, message: 'Unexpected response.' }));
    if (!response.ok) throw new Error(json.message || 'Request failed.');
    return json.data;
  };

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const me = await request('/api/auth/me');
      if (!me) {
        setSignedIn(false);
        return;
      }
      setSignedIn(true);
      const [profileData, orderData, favoriteData, reviewData] = await Promise.all([
        request('/api/account/profile'),
        request('/api/account/orders'),
        request('/api/account/favorites'),
        request('/api/account/reviews'),
      ]);
      setUser(profileData.user);
      setAddresses(profileData.addresses || []);
      setProfile({ name: profileData.user?.name || '', phone: profileData.user?.phone || '' });
      setOrders(orderData || []);
      setFavorites(favoriteData || []);
      setReviews(reviewData || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'We could not load your account.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    const hash = window.location.hash.replace('#', '') as Tab;
    if (TABS.some((item) => item.key === hash)) setTab(hash);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    setNotice('');
    try {
      await request('/api/account/profile', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(profile) });
      setNotice('Profile updated.');
      router.refresh();
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : 'Update failed.'); }
  };

  const saveAddress = async (event: React.FormEvent) => {
    event.preventDefault();
    setNotice('');
    try {
      await request('/api/account/addresses', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(address) });
      setNotice('Address saved.');
      setAddress({ label: 'Home', fullName: '', phone: '', line1: '', line2: '', city: '', area: '', postalCode: '', isDefault: false });
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not save address.'); }
  };

  const removeAddress = async (id: number) => {
    try {
      await request(`/api/account/addresses?id=${id}`, { method: 'DELETE' });
      setAddresses((current) => current.filter((item) => item.id !== id));
      setNotice('Address removed.');
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not remove address.'); }
  };

  const submitReview = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!reviewForm) return;
    try {
      await request('/api/reviews', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(reviewForm) });
      setNotice('Thanks! Your review was submitted for approval.');
      setReviewForm(null);
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not submit review.'); }
  };

  const logout = async () => {
    await request('/api/auth/logout', { method: 'POST' });
    router.push('/');
    router.refresh();
  };

  if (loading) {
    return <div className="section-shell py-20 text-center text-chocolate/60">Loading your account...</div>;
  }

  if (!signedIn) {
    return (
      <>
        <PageHero eyebrow="Your corner" title="MY ACCOUNT" description="Log in to see orders, addresses, favorites and reviews." crumbs={[{ label: 'Account' }]} />
        <div className="section-shell py-16 text-center">
          <div className="mx-auto max-w-lg rounded-[2.5rem] border-[3px] border-chocolate bg-softwhite p-10 shadow-softsticker">
            <span className="text-5xl">🌽</span>
            <h2 className="mt-4 font-display text-2xl font-bold">Please log in</h2>
            <p className="mt-2 text-sm text-chocolate/65">Guest checkout still works. An account just keeps everything together.</p>
            <div className="mt-6 flex justify-center gap-3">
              <Link href="/login" className="btn-primary">Log in</Link>
              <Link href="/register" className="btn-outline">Register</Link>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHero eyebrow="Your corner" title={`HI, ${user?.name?.split(' ')[0]?.toUpperCase() || 'FRIEND'}!`} description="Manage your details and see your real activity." crumbs={[{ label: 'Account' }]} />
      <div className="section-shell py-10">
        {notice && <p className="mb-5 rounded-xl border-2 border-emerald-600 bg-white p-3 text-sm font-semibold text-emerald-700">{notice}</p>}
        {error && <p className="mb-5 rounded-xl border-2 border-flame bg-white p-3 text-sm font-semibold text-flame">{error}</p>}
        <div className="grid gap-6 lg:grid-cols-[230px_1fr]">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <nav className="space-y-2 rounded-[2rem] border-[3px] border-chocolate bg-softwhite p-3 shadow-softsticker">
              {TABS.map((item) => (
                <button key={item.key} type="button" onClick={() => setTab(item.key)} className={`flex w-full items-center gap-2 rounded-xl px-3 py-3 text-left text-sm font-bold transition ${tab === item.key ? 'bg-sunshine shadow-hard' : 'hover:bg-cream'}`}>
                  <item.icon size={17} /> {item.label}
                </button>
              ))}
              <button type="button" onClick={logout} className="flex w-full items-center gap-2 rounded-xl px-3 py-3 text-left text-sm font-bold text-flame hover:bg-flame/10"><LogOut size={17} /> Log out</button>
            </nav>
          </aside>

          <div className="rounded-[2.5rem] border-[3px] border-chocolate bg-softwhite p-5 shadow-softsticker sm:p-7">
            {tab === 'profile' && (
              <section>
                <h2 className="font-display text-2xl font-bold">Your profile</h2>
                <p className="mt-1 text-sm text-chocolate/60">Signed in as {user?.email}</p>
                <form onSubmit={saveProfile} className="mt-6 grid max-w-xl gap-4 sm:grid-cols-2">
                  <label className="block"><span className="label">Name</span><input required value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} className="field" /></label>
                  <label className="block"><span className="label">Phone</span><input value={profile.phone} onChange={(event) => setProfile({ ...profile, phone: event.target.value })} className="field" /></label>
                  <button type="submit" className="btn-primary sm:col-span-2 justify-center sm:w-48">Save changes</button>
                </form>
              </section>
            )}

            {tab === 'orders' && (
              <section>
                <h2 className="font-display text-2xl font-bold">Order history</h2>
                {orders.length === 0 ? (
                  <p className="mt-4 rounded-2xl border-2 border-dashed border-chocolate/20 p-6 text-sm text-chocolate/60">You have not placed an account-linked order yet.</p>
                ) : (
                  <ul className="mt-5 space-y-3">
                    {orders.map((order) => (
                      <li key={order.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-chocolate/15 bg-cream/40 p-4">
                        <div>
                          <p className="font-display font-bold">{order.order_number}</p>
                          <p className="text-xs capitalize text-chocolate/55">{formatDateTime(order.created_at)} · {order.order_type} · {order.status.replaceAll('_', ' ')}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold">{formatMoney(order.total, order.currency)}</span>
                          <Link href={`/track?order=${encodeURIComponent(order.order_number)}`} className="btn-outline btn-small">Track</Link>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}

            {tab === 'addresses' && (
              <section>
                <h2 className="font-display text-2xl font-bold">Saved addresses</h2>
                <div className="mt-5 grid gap-4 lg:grid-cols-2">
                  <form onSubmit={saveAddress} className="space-y-3 rounded-2xl border-[3px] border-chocolate bg-cream/40 p-4">
                    <h3 className="font-display font-bold">Add an address</h3>
                    <input required placeholder="Label (Home, Work)" value={address.label} onChange={(event) => setAddress({ ...address, label: event.target.value })} className="field" />
                    <input required placeholder="Full name" value={address.fullName} onChange={(event) => setAddress({ ...address, fullName: event.target.value })} className="field" />
                    <input required placeholder="Phone" value={address.phone} onChange={(event) => setAddress({ ...address, phone: event.target.value })} className="field" />
                    <input required placeholder="Address line 1" value={address.line1} onChange={(event) => setAddress({ ...address, line1: event.target.value })} className="field" />
                    <input placeholder="Address line 2" value={address.line2} onChange={(event) => setAddress({ ...address, line2: event.target.value })} className="field" />
                    <div className="grid grid-cols-2 gap-2">
                      <input required placeholder="City" value={address.city} onChange={(event) => setAddress({ ...address, city: event.target.value })} className="field" />
                      <input placeholder="Area" value={address.area} onChange={(event) => setAddress({ ...address, area: event.target.value })} className="field" />
                    </div>
                    <label className="flex items-center gap-2 text-xs font-semibold"><input type="checkbox" checked={address.isDefault} onChange={(event) => setAddress({ ...address, isDefault: event.target.checked })} /> Set as default</label>
                    <button type="submit" className="btn-primary btn-small w-full justify-center"><Plus size={16} /> Save address</button>
                  </form>
                  <div className="space-y-3">
                    {addresses.length === 0 && <p className="rounded-2xl border-2 border-dashed border-chocolate/20 p-6 text-sm text-chocolate/60">No saved addresses yet.</p>}
                    {addresses.map((item) => (
                      <article key={item.id} className="rounded-2xl border-2 border-chocolate/15 bg-softwhite p-4">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-display font-bold">{item.label} {item.is_default ? <span className="sticker-label ml-1 text-[9px]">Default</span> : null}</p>
                          <button type="button" onClick={() => removeAddress(item.id)} aria-label="Delete address" className="text-chocolate/40 hover:text-flame"><Trash2 size={16} /></button>
                        </div>
                        <p className="mt-2 text-sm font-semibold">{item.full_name}</p>
                        <p className="text-xs text-chocolate/60">{item.phone}</p>
                        <p className="mt-1 text-xs text-chocolate/60">{[item.address_line1, item.address_line2, item.area, item.city, item.postal_code].filter(Boolean).join(', ')}</p>
                      </article>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {tab === 'favorites' && (
              <section id="favorites">
                <h2 className="font-display text-2xl font-bold">Favorite flavors</h2>
                {favorites.length === 0 ? (
                  <p className="mt-4 rounded-2xl border-2 border-dashed border-chocolate/20 p-6 text-sm text-chocolate/60">No favorites saved yet. Tap the heart on a product to add one.</p>
                ) : (
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    {favorites.map((item) => (
                      <Link key={item.id} href={`/products/${item.slug}`} className="flex gap-3 rounded-2xl border-2 border-chocolate/15 bg-cream/40 p-3 transition hover:border-chocolate">
                        <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 border-chocolate/15 bg-white">
                          {item.image ? <Image src={item.image} alt="" fill sizes="64px" className="object-cover" /> : <span className="flex h-full items-center justify-center">🌽</span>}
                        </span>
                        <span>
                          <span className="block font-display font-bold">{item.name}</span>
                          <span className="text-xs text-chocolate/55">{item.price_pkr === null ? 'Price to be set' : formatMoney(item.price_pkr)}</span>
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </section>
            )}

            {tab === 'reviews' && (
              <section>
                <h2 className="font-display text-2xl font-bold">Your reviews</h2>
                <p className="mt-1 text-sm text-chocolate/60">You can review products from delivered orders. Reviews appear publicly after approval.</p>
                <div className="mt-5 space-y-3">
                  {reviews.length === 0 && <p className="rounded-2xl border-2 border-dashed border-chocolate/20 p-6 text-sm text-chocolate/60">No delivered products are available to review yet.</p>}
                  {reviews.map((item) => (
                    <article key={`${item.product_id}-${item.order_number}`} className="rounded-2xl border-2 border-chocolate/15 bg-cream/40 p-4">
                      <p className="font-display font-bold">{item.product_name || `Product #${item.product_id}`}</p>
                      <p className="text-xs text-chocolate/55">From order {item.order_number} · {formatDate(item.created_at)}</p>
                      {item.review_id ? (
                        <p className="mt-2 text-xs font-bold capitalize">Review status: {item.review_status} {item.rating ? `· ${item.rating} stars` : ''}</p>
                      ) : reviewForm?.productId === item.product_id && item.product_slug ? (
                        <form onSubmit={submitReview} className="mt-3 space-y-2">
                          <select value={reviewForm.rating} onChange={(event) => setReviewForm({ ...reviewForm, rating: Number(event.target.value) })} className="field">
                            {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} stars</option>)}
                          </select>
                          <input placeholder="Title (optional)" value={reviewForm.title} onChange={(event) => setReviewForm({ ...reviewForm, title: event.target.value })} className="field" />
                          <textarea required minLength={10} rows={3} placeholder="Share your experience" value={reviewForm.body} onChange={(event) => setReviewForm({ ...reviewForm, body: event.target.value })} className="field" />
                          <div className="flex gap-2">
                            <button type="submit" className="btn-primary btn-small">Submit review</button>
                            <button type="button" onClick={() => setReviewForm(null)} className="btn-outline btn-small">Cancel</button>
                          </div>
                        </form>
                      ) : (
                        <button type="button" onClick={() => setReviewForm({ productId: item.product_id, rating: 5, title: '', body: '' })} className="btn-outline btn-small mt-3"><Star size={15} /> Write review</button>
                      )}
                    </article>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
