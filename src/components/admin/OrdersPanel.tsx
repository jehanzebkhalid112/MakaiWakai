'use client';

import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { adminFetch, jsonHeaders } from './adminUtils';
import { formatMoney } from '@/lib/money';
import { formatDateTime } from '@/lib/dates';

interface Order {
  id: number;
  order_number: string;
  guest_name: string;
  phone: string;
  order_type: string;
  status: string;
  payment_method: string;
  payment_status: string;
  total: number;
  currency: string;
  created_at: string;
}

interface OrderDetail {
  order: Order & { address_json: string | null; notes: string | null; coupon_code: string | null; subtotal: number; discount: number; delivery_fee: number; tax: number; pickup_at: string | null };
  items: { name_snapshot: string; quantity: number; size_name: string; options_json: string; line_total: number }[];
  payments: { method: string; amount: number; status: string; reference: string | null }[];
}

const STATUSES = ['order_received', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'];
const PAYMENTS = ['pending', 'awaiting_verification', 'paid', 'failed', 'refunded'];

export default function OrdersPanel() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [detail, setDetail] = useState<OrderDetail | null>(null);
  const [update, setUpdate] = useState({ status: '', paymentStatus: '', notes: '' });
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (status) params.set('status', status);
    try { setOrders(await adminFetch<Order[]>(`/api/orders${params.size ? `?${params}` : ''}`)); }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not load orders.'); }
  };

  useEffect(() => { void load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  const open = async (order: Order) => {
    setNotice('');
    try {
      const data = await adminFetch<OrderDetail>(`/api/orders/${order.id}`);
      setDetail(data);
      setUpdate({ status: data.order.status, paymentStatus: data.order.payment_status, notes: data.order.notes || '' });
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not load order details.'); }
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!detail) return;
    try {
      await adminFetch(`/api/orders/${detail.order.id}`, { method: 'PATCH', headers: jsonHeaders(), body: JSON.stringify(update) });
      setNotice('Order updated.');
      await open(detail.order);
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not update order.'); }
  };

  return (
    <div className="space-y-6">
      {notice && <p className="rounded-xl border-2 border-emerald-600 bg-white p-3 text-sm font-semibold text-emerald-700">{notice}</p>}
      {error && <p className="rounded-xl border-2 border-flame bg-white p-3 text-sm font-semibold text-flame">{error}</p>}

      <form onSubmit={(event) => { event.preventDefault(); void load(); }} className="flex flex-wrap gap-2 rounded-2xl border-[3px] border-chocolate bg-softwhite p-4">
        <div className="relative min-w-[220px] flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-chocolate/40" size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Order number, name or phone" className="field pl-9" /></div>
        <select value={status} onChange={(event) => setStatus(event.target.value)} className="field w-auto"><option value="">All statuses</option>{STATUSES.map((item) => <option key={item} value={item}>{item.replaceAll('_', ' ')}</option>)}</select>
        <button type="submit" className="btn-primary btn-small">Filter</button>
      </form>

      {detail && (
        <form onSubmit={save} className="space-y-4 rounded-[2rem] border-[3px] border-chocolate bg-sunshine p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-2xl font-bold">{detail.order.order_number}</h3>
            <button type="button" onClick={() => setDetail(null)} className="btn-outline btn-small">Close</button>
          </div>
          <p className="text-sm">{detail.order.guest_name} · {detail.order.phone} · {detail.order.order_type} · {formatMoney(detail.order.total, detail.order.currency)}</p>
          {detail.order.address_json && <p className="text-xs text-chocolate/65">{detail.order.address_json}</p>}
          <ul className="space-y-1 rounded-xl bg-white/70 p-3 text-sm">
            {detail.items.map((item, index) => (
              <li key={index} className="flex justify-between gap-2"><span>{item.quantity} × {item.name_snapshot} <span className="text-xs text-chocolate/55">{item.size_name} {item.options_json !== '[]' ? `· ${JSON.parse(item.options_json).join(', ')}` : ''}</span></span><span className="font-bold">{formatMoney(item.line_total, detail.order.currency)}</span></li>
            ))}
          </ul>
          <div className="grid gap-3 sm:grid-cols-2">
            <label><span className="label">Order status</span><select value={update.status} onChange={(event) => setUpdate({ ...update, status: event.target.value })} className="field">{STATUSES.map((item) => <option key={item} value={item}>{item.replaceAll('_', ' ')}</option>)}</select></label>
            <label><span className="label">Payment status (manual verification)</span><select value={update.paymentStatus} onChange={(event) => setUpdate({ ...update, paymentStatus: event.target.value })} className="field">{PAYMENTS.map((item) => <option key={item} value={item}>{item.replaceAll('_', ' ')}</option>)}</select></label>
            <label className="sm:col-span-2"><span className="label">Internal notes</span><textarea rows={2} value={update.notes} onChange={(event) => setUpdate({ ...update, notes: event.target.value })} className="field" /></label>
          </div>
          <p className="text-[11px] text-chocolate/60">Marking payment as paid is a manual action. The system does not verify bank transfers or any payment gateway.</p>
          <button type="submit" className="btn-brown w-full justify-center">Save order update</button>
        </form>
      )}

      <section className="rounded-[2rem] border-[3px] border-chocolate bg-softwhite p-4">
        <h3 className="font-display text-xl font-bold">Orders ({orders.length})</h3>
        <div className="mt-3 overflow-x-auto">
          <table className="data-table w-full min-w-[820px]">
            <thead><tr><th>Order</th><th>Customer</th><th>Type</th><th>Status</th><th>Payment</th><th>Total</th><th>Action</th></tr></thead>
            <tbody>{orders.map((order) => (
              <tr key={order.id}>
                <td className="font-semibold">{order.order_number}<span className="block text-xs text-chocolate/50">{formatDateTime(order.created_at)}</span></td>
                <td>{order.guest_name}<span className="block text-xs text-chocolate/50">{order.phone}</span></td>
                <td>{order.order_type}</td>
                <td className="capitalize">{order.status.replaceAll('_', ' ')}</td>
                <td className="capitalize">{order.payment_status.replaceAll('_', ' ')}</td>
                <td className="font-bold">{formatMoney(order.total, order.currency)}</td>
                <td><button type="button" onClick={() => open(order)} className="btn-outline btn-small">Manage</button></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
