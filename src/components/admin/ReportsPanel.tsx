import Link from 'next/link';
import { Download } from 'lucide-react';

const REPORTS = [
  { type: 'orders', label: 'Orders CSV', description: 'Order numbers, customers, status, payment, totals and fees.' },
  { type: 'products', label: 'Products CSV', description: 'Product prices, availability, flavor, category and stock.' },
  { type: 'customers', label: 'Customers CSV', description: 'Registered customers, order counts and spending.' },
];

export default function ReportsPanel() {
  return (
    <div className="space-y-4">
      <p className="rounded-2xl border-2 border-dashed border-chocolate/25 bg-cream/50 p-5 text-sm text-chocolate/65">
        Reports are generated from saved database records when you click download. No data is cached or simulated.
      </p>
      <div className="grid gap-4 md:grid-cols-3">
        {REPORTS.map((report) => (
          <article key={report.type} className="rounded-[2rem] border-[3px] border-chocolate bg-softwhite p-5 shadow-softsticker">
            <h3 className="font-display text-xl font-bold">{report.label}</h3>
            <p className="mt-2 text-sm text-chocolate/65">{report.description}</p>
            <a href={`/api/admin/reports?type=${report.type}`} className="btn-primary btn-small mt-5 w-full justify-center"><Download size={15} /> Download</a>
          </article>
        ))}
      </div>
      <div className="rounded-[2rem] border-[3px] border-chocolate bg-sunshine p-5">
        <h3 className="font-display text-xl font-bold">What is not included</h3>
        <p className="mt-2 text-sm text-chocolate/70">
          Payment gateway settlements are not reported because no gateway is integrated. Manual payment status changes are recorded on orders only.
        </p>
      </div>
    </div>
  );
}
