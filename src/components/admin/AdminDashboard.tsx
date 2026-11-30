'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { BarChart3, ClipboardList, FileText, Heart, Image, LogOut, Mail, MapPin, Package, Settings, TicketPercent, Users } from 'lucide-react';
import PageHero from '@/components/PageHero';
import { adminFetch, jsonHeaders } from './adminUtils';
import OverviewPanel from './OverviewPanel';
import ProductsPanel from './ProductsPanel';
import FlavorsPanel from './FlavorsPanel';
import OrdersPanel from './OrdersPanel';
import PromotionsPanel from './PromotionsPanel';
import CustomersPanel from './CustomersPanel';
import InboxPanel from './InboxPanel';
import ReviewsPanel from './ReviewsPanel';
import DeliveryPanel from './DeliveryPanel';
import ContentPanel from './ContentPanel';
import ReportsPanel from './ReportsPanel';
import SettingsPanel from './SettingsPanel';

type Tab = 'overview' | 'products' | 'flavors' | 'orders' | 'promotions' | 'customers' | 'inbox' | 'reviews' | 'delivery' | 'content' | 'reports' | 'settings';

const TABS: { key: Tab; label: string; icon: typeof BarChart3 }[] = [
  { key: 'overview', label: 'Overview', icon: BarChart3 },
  { key: 'products', label: 'Products', icon: Package },
  { key: 'flavors', label: 'Flavors', icon: Image },
  { key: 'orders', label: 'Orders', icon: ClipboardList },
  { key: 'promotions', label: 'Promotions', icon: TicketPercent },
  { key: 'customers', label: 'Customers', icon: Users },
  { key: 'inbox', label: 'Inbox', icon: Mail },
  { key: 'reviews', label: 'Reviews', icon: Heart },
  { key: 'delivery', label: 'Delivery', icon: MapPin },
  { key: 'content', label: 'Content', icon: FileText },
  { key: 'reports', label: 'Reports', icon: BarChart3 },
  { key: 'settings', label: 'Settings', icon: Settings },
];

export default function AdminDashboard() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [tab, setTab] = useState<Tab>('overview');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((response) => response.json())
      .then((json) => setAuthorized(Boolean(json.ok && json.data?.role === 'admin')))
      .catch(() => setAuthorized(false));
    const requested = new URLSearchParams(window.location.search).get('tab') as Tab | null;
    if (requested && TABS.some((item) => item.key === requested)) setTab(requested);
  }, []);

  const login = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await adminFetch('/api/admin/login', { method: 'POST', headers: jsonHeaders(), body: JSON.stringify({ email, password }) });
      setAuthorized(true);
      setPassword('');
      router.refresh();
    } catch (err) { setError(err instanceof Error ? err.message : 'Admin login failed.'); }
    finally { setLoading(false); }
  };

  const logout = async () => {
    await adminFetch('/api/auth/logout', { method: 'POST' });
    setAuthorized(false);
    router.refresh();
  };

  if (authorized === null) return <div className="section-shell py-20 text-center text-chocolate/60">Checking admin session...</div>;

  if (!authorized) {
    return (
      <>
        <PageHero eyebrow="Restricted area" title="ADMIN LOGIN" description="Sign in with the store owner account to manage real data." crumbs={[{ label: 'Admin' }]} />
        <div className="section-shell py-12">
          <form onSubmit={login} className="mx-auto max-w-md space-y-4 rounded-[2.5rem] border-[3px] border-chocolate bg-softwhite p-7 shadow-sticker">
            <h2 className="font-display text-2xl font-bold">Owner access</h2>
            <p className="text-sm text-chocolate/60">The local admin credentials are stored in <code>.env.local</code> and were used during database setup.</p>
            <label className="block"><span className="label">Admin email</span><input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="field" autoComplete="username" /></label>
            <label className="block"><span className="label">Password</span><input required type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="field" autoComplete="current-password" /></label>
            {error && <p className="rounded-xl border-2 border-flame bg-white p-3 text-sm font-semibold text-flame">{error}</p>}
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center disabled:opacity-50">{loading ? 'Checking...' : 'Log in to admin'}</button>
          </form>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHero eyebrow="Control room" title="ADMIN DASHBOARD" description="Manage the real catalog, orders, customers, content and settings." crumbs={[{ label: 'Admin' }]} />
      <div className="section-shell py-8">
        <div className="grid gap-6 lg:grid-cols-[230px_1fr]">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <nav className="flex flex-wrap gap-2 rounded-[2rem] border-[3px] border-chocolate bg-softwhite p-3 shadow-softsticker lg:flex-col" aria-label="Admin sections">
              {TABS.map((item) => (
                <button key={item.key} type="button" onClick={() => setTab(item.key)} className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-bold transition ${tab === item.key ? 'bg-sunshine shadow-hard' : 'hover:bg-cream'}`}>
                  <item.icon size={16} /> {item.label}
                </button>
              ))}
              <button type="button" onClick={logout} className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-bold text-flame hover:bg-flame/10"><LogOut size={16} /> Log out</button>
            </nav>
          </aside>
          <div className="min-w-0 rounded-[2rem] border-[3px] border-chocolate bg-cream/30 p-4 sm:p-6">
            {tab === 'overview' && <OverviewPanel />}
            {tab === 'products' && <ProductsPanel />}
            {tab === 'flavors' && <FlavorsPanel />}
            {tab === 'orders' && <OrdersPanel />}
            {tab === 'promotions' && <PromotionsPanel />}
            {tab === 'customers' && <CustomersPanel />}
            {tab === 'inbox' && <InboxPanel />}
            {tab === 'reviews' && <ReviewsPanel />}
            {tab === 'delivery' && <DeliveryPanel />}
            {tab === 'content' && <ContentPanel />}
            {tab === 'reports' && <ReportsPanel />}
            {tab === 'settings' && <SettingsPanel />}
          </div>
        </div>
      </div>
    </>
  );
}
