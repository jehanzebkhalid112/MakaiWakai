'use client';

import { useEffect, useState } from 'react';
import { adminFetch } from './adminUtils';
import { formatMoney } from '@/lib/money';
import { formatDate } from '@/lib/dates';

interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  created_at: string;
  order_count: number;
  total_spending: number;
}

export default function CustomersPanel() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    adminFetch<Customer[]>('/api/admin/customers').then(setCustomers).catch((err) => setError(err.message));
  }, []);

  return (
    <div className="space-y-4">
      {error && <p className="rounded-xl border-2 border-flame bg-white p-3 text-sm font-semibold text-flame">{error}</p>}
      <section className="rounded-[2rem] border-[3px] border-chocolate bg-softwhite p-4">
        <h3 className="font-display text-xl font-bold">Customers ({customers.length})</h3>
        <div className="mt-3 overflow-x-auto">
          <table className="data-table w-full min-w-[700px]">
            <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Orders</th><th>Spending</th><th>Joined</th></tr></thead>
            <tbody>{customers.map((customer) => (
              <tr key={customer.id}>
                <td className="font-semibold">{customer.name}</td>
                <td>{customer.email}</td>
                <td>{customer.phone || '—'}</td>
                <td>{customer.order_count}</td>
                <td className="font-bold">{formatMoney(customer.total_spending)}</td>
                <td>{formatDate(customer.created_at)}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
