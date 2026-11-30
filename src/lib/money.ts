export function formatMoney(amount: number | null | undefined, currency = 'PKR'): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) return 'Price to be set';
  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}
