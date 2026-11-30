'use client';

import { Printer } from 'lucide-react';

export default function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="btn-outline justify-center no-print">
      <Printer size={17} /> Print receipt
    </button>
  );
}
