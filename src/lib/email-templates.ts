import { formatMoney } from './money';

export interface OrderEmailItem {
  name: string;
  quantity: number;
  sizeName: string;
  options: string[];
  lineTotal: number;
}

export interface OrderEmailInput {
  orderNumber: string;
  customerName: string;
  email: string;
  phone: string;
  orderType: 'delivery' | 'pickup';
  paymentMethod: string;
  paymentStatus: string;
  currency: string;
  items: OrderEmailItem[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  tax: number;
  total: number;
  trackingUrl: string;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[char] || char);
}

function itemLines(input: OrderEmailInput): string {
  return input.items
    .map((item) => {
      const options = item.options.length > 0 ? ` (${item.options.join(', ')})` : '';
      return `- ${item.quantity} × ${item.name} — ${item.sizeName}${options} — ${formatMoney(item.lineTotal, input.currency)}`;
    })
    .join('\n');
}

export function orderConfirmationEmail(input: OrderEmailInput) {
  const subject = `Makai Wakai order ${input.orderNumber}`;
  const text = [
    `Hi ${input.customerName},`,
    '',
    `We saved your Makai Wakai order ${input.orderNumber}.`,
    '',
    'Items:',
    itemLines(input),
    '',
    `Subtotal: ${formatMoney(input.subtotal, input.currency)}`,
    `Discount: − ${formatMoney(input.discount, input.currency)}`,
    `Delivery: ${formatMoney(input.deliveryFee, input.currency)}`,
    `Tax: ${formatMoney(input.tax, input.currency)}`,
    `Total: ${formatMoney(input.total, input.currency)}`,
    '',
    `Order type: ${input.orderType === 'pickup' ? 'Self pickup' : 'Home delivery'}`,
    `Payment: ${input.paymentMethod.replaceAll('_', ' ')} (${input.paymentStatus.replaceAll('_', ' ')})`,
    `Phone: ${input.phone}`,
    `Email: ${input.email}`,
    '',
    `Track your order: ${input.trackingUrl}`,
    '',
    'Status changes are entered by the business.',
    'Thank you for ordering from Makai Wakai.',
  ].join('\n');

  const htmlItems = input.items
    .map((item) => {
      const options = item.options.length > 0 ? ` · ${escapeHtml(item.options.join(', '))}` : '';
      return `<li>${item.quantity} × ${escapeHtml(item.name)} — ${escapeHtml(item.sizeName)}${options} — <strong>${formatMoney(item.lineTotal, input.currency)}</strong></li>`;
    })
    .join('');

  const html = `
    <div style="font-family:Arial,sans-serif;color:#40200f;line-height:1.6">
      <h1 style="color:#b45309">Makai Wakai</h1>
      <p>Hi ${escapeHtml(input.customerName)},</p>
      <p>We saved your order <strong>${escapeHtml(input.orderNumber)}</strong>.</p>
      <h2>Items</h2>
      <ul>${htmlItems}</ul>
      <p>
        Subtotal: ${formatMoney(input.subtotal, input.currency)}<br />
        Discount: − ${formatMoney(input.discount, input.currency)}<br />
        Delivery: ${formatMoney(input.deliveryFee, input.currency)}<br />
        Tax: ${formatMoney(input.tax, input.currency)}<br />
        <strong>Total: ${formatMoney(input.total, input.currency)}</strong>
      </p>
      <p>
        Order type: ${input.orderType === 'pickup' ? 'Self pickup' : 'Home delivery'}<br />
        Payment: ${escapeHtml(input.paymentMethod.replaceAll('_', ' '))} (${escapeHtml(input.paymentStatus.replaceAll('_', ' '))})<br />
        Phone: ${escapeHtml(input.phone)}<br />
        Email: ${escapeHtml(input.email)}
      </p>
      <p><a href="${escapeHtml(input.trackingUrl)}">Track your order</a></p>
      <p>Status changes are entered by the business.</p>
      <p>Thank you for ordering from Makai Wakai.</p>
    </div>
  `.trim();

  return { subject, text, html };
}

export function newOrderAdminEmail(input: OrderEmailInput) {
  const subject = `New Makai Wakai order ${input.orderNumber}`;
  const text = [
    `A new order was saved: ${input.orderNumber}.`,
    '',
    `Customer: ${input.customerName}`,
    `Phone: ${input.phone}`,
    `Email: ${input.email}`,
    `Order type: ${input.orderType === 'pickup' ? 'Self pickup' : 'Home delivery'}`,
    `Payment: ${input.paymentMethod.replaceAll('_', ' ')} (${input.paymentStatus.replaceAll('_', ' ')})`,
    '',
    'Items:',
    itemLines(input),
    '',
    `Total: ${formatMoney(input.total, input.currency)}`,
    `Track: ${input.trackingUrl}`,
  ].join('\n');

  return {
    subject,
    text,
    html: `<div style="font-family:Arial,sans-serif;color:#40200f"><h2>New order ${escapeHtml(input.orderNumber)}</h2><pre style="white-space:pre-wrap">${escapeHtml(text)}</pre></div>`,
  };
}
