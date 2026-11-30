'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { adminFetch } from './adminUtils';
import { formatMoney } from '@/lib/money';

interface Overview {
  totalOrders: number;
  todayOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalRevenue: number;
  monthlyRevenue: number;
  customers: number;
  newMessages: number;
  popularProducts: { name: string; qty: number; revenue: number }[];
  recentOrders: { order_number: string; guest_name: string; total: number; status: string; created_at: string }[];
  lowStock: { name: string; stock_qty: number }[];
}

export default function OverviewPanel() {
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    adminFetch<Overview>('/api/admin/overview').then(setData).catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="text-sm font-semibold text-flame">{error}</p>;
  if (!data) return <p className="text-sm text-chocolate/60">Loading overview...</p>;

  const metrics = [
    { label: 'Total orders', value: data.totalOrders },
    { label: 'Today', value: data.todayOrders },
    { label: 'Pending', value: data.pendingOrders },
    { label: 'Delivered', value: data.completedOrders },
    { label: 'Customers', value: data.customers },
    { label: 'New messages', value: data.newMessages },
    { label: 'Total revenue', value: formatMoney(data.totalRevenue) },
    { label: 'This month', value: formatMoney(data.monthlyRevenue) },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric) => (
          <div key={metric.label} className="rounded-2xl border-[3px] border-chocolate bg-cream/50 p-4 shadow-softsticker">
            <p className="text-xs font-bold uppercase tracking-wide text-chocolate/55">{metric.label}</p>
            <p className="mt-1 font-display text-2xl font-bold">{metric.value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border-[3px] border-chocolate bg-sunshine p-5">
        <h3 className="font-display text-xl font-bold">Setup checklist</h3>
        <p className="mt-1 text-xs text-chocolate/65">These are real data checks, not simulated progress.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href="/admin?tab=products" className="btn-outline btn-small">Set product prices</Link>
          <Link href="/admin?tab=delivery" className="btn-outline btn-small">Add delivery zones</Link>
          <Link href="/admin?tab=settings" className="btn-outline btn-small">Add contact details</Link>
          <Link href="/admin?tab=reports" className="btn-outline btn-small">Download reports</Link>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border-[3px] border-chocolate bg-softwhite p-5">
          <h3 className="font-display text-xl font-bold">Recent orders</h3>
          {data.recentOrders.length === 0 ? <p className="mt-3 text-sm text-chocolate/60">No orders yet.</p> : (
            <ul className="mt-3 space-y-2 text-sm">
              {data.recentOrders.map((order) => (
                <li key={order.order_number} className="flex justify-between gap-2 border-b border-chocolate/10 pb-2">
                  <span><strong>{order.order_number}</strong><span className="block text-xs text-chocolate/55">{order.guest_name} · {order.status.replaceAll('_', ' ')}</span></span>
                  <span className="font-bold">{formatMoney(order.total)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="rounded-2xl border-[3px] border-chocolate bg-softwhite p-5">
          <h3 className="font-display text-xl font-bold">Popular products</h3>
          {data.popularProducts.length === 0 ? <p className="mt-3 text-sm text-chocolate/60">No sales data yet.</p> : (
            <ul className="mt-3 space-y-2 text-sm">
              {data.popularProducts.map((product) => (
                <li key={product.name} className="flex justify-between gap-2 border-b border-chocolate/10 pb-2">
                  <span>{product.name}</span><span className="font-bold">{product.qty} sold</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {data.lowStock.length > 0 && (
        <section className="rounded-2xl border-[3px] border-flame bg-white p-5">
          <h3 className="font-display text-xl font-bold text-flame">Low stock</h3>
          <ul className="mt-2 text-sm">{data.lowStock.map((item) => <li key={item.name}>{item.name}: {item.stock_qty}</li>)}</ul>
        </section>
      )}
    </div>
  );
}
