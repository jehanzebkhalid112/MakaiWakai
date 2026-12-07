import { getDb } from './db';
import { getOptionGroups, getProductById, getVariants } from './catalog';
import { getSettings } from './settings';
import { round2 } from './money';
import { businessDateKey } from './dates';

export interface CartInputItem {
  productId: number;
  variantId?: number | null;
  optionValueIds?: number[];
  quantity: number;
  instructions?: string;
  customLabel?: string;
  spice?: string;
}

export interface PricedLine {
  productId: number;
  variantId: number | null;
  name: string;
  flavorName: string;
  sizeName: string;
  options: string[];
  customLabel: string | null;
  spiceLevel: string | null;
  instructions: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface PricedCart {
  lines: PricedLine[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  tax: number;
  total: number;
  couponCode?: string;
}

export class CartPricingError extends Error {}

export async function priceCart(items: CartInputItem[]): Promise<PricedCart> {
  if (!Array.isArray(items) || items.length === 0) {
    throw new CartPricingError('Your cart is empty.');
  }
  if (items.length > 40) throw new CartPricingError('Too many items in the cart.');

  const lines: PricedLine[] = [];
  for (const item of items) {
    const quantity = Number(item.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 30) {
      throw new CartPricingError('Invalid item quantity.');
    }
    const product = await getProductById(Number(item.productId));
    if (!product) throw new CartPricingError('One of your items is no longer available.');
    if (!product.is_available) throw new CartPricingError(`${product.name} is currently unavailable.`);
    if (product.price_pkr === null || Number.isNaN(Number(product.price_pkr))) {
      throw new CartPricingError(`${product.name} does not have a confirmed price yet. Please contact the business.`);
    }
    if (product.track_inventory && product.stock_qty < quantity) {
      throw new CartPricingError(`Only ${product.stock_qty} of ${product.name} are available.`);
    }

    const variants = await getVariants(product.id);
    let variantDelta = 0;
    let sizeName = 'Standard';
    if (item.variantId) {
      const variant = variants.find((v) => v.id === Number(item.variantId));
      if (!variant) throw new CartPricingError('Selected size is unavailable.');
      variantDelta = Number(variant.price_delta_pkr) || 0;
      sizeName = variant.name;
    } else if (variants.length > 0) {
      throw new CartPricingError('Please choose a size.');
    }

    const groups = await getOptionGroups(product.id);
    const selectedIds = Array.isArray(item.optionValueIds) ? item.optionValueIds.map(Number) : [];
    const selectedSet = new Set(selectedIds);
    const options: string[] = [];
    let optionsDelta = 0;

    for (const group of groups) {
      const groupValues = group.values.filter((v) => selectedSet.has(v.id));
      if (group.is_required && groupValues.length === 0) {
        throw new CartPricingError(`Please choose ${group.name}.`);
      }
      if (groupValues.length > group.max_selections) {
        throw new CartPricingError(`Too many selections for ${group.name}.`);
      }
      for (const value of groupValues) {
        options.push(value.name);
        optionsDelta += Number(value.price_delta_pkr) || 0;
      }
    }
    const validIds = new Set(groups.flatMap((g) => g.values.map((v) => v.id)));
    if (selectedIds.some((id) => !validIds.has(id))) {
      throw new CartPricingError('One of your selected add-ons is unavailable.');
    }

    const unitPrice = round2(Number(product.price_pkr) + variantDelta + optionsDelta);
    lines.push({
      productId: product.id,
      variantId: item.variantId ? Number(item.variantId) : null,
      name: item.customLabel?.trim() ? item.customLabel.trim().slice(0, 120) : product.name,
      flavorName: product.flavor_name || '',
      sizeName,
      options,
      customLabel: item.customLabel?.trim() ? item.customLabel.trim().slice(0, 120) : null,
      spiceLevel: item.spice?.trim() ? item.spice.trim().slice(0, 60) : null,
      instructions: String(item.instructions || '').slice(0, 500),
      quantity,
      unitPrice,
      lineTotal: round2(unitPrice * quantity),
    });
  }

  const subtotal = round2(lines.reduce((sum, line) => sum + line.lineTotal, 0));
  return { lines, subtotal, discount: 0, deliveryFee: 0, tax: 0, total: subtotal };
}

export async function findDeliveryZone(area: string, city: string) {
  const zones = await getDb()
    .prepare('SELECT * FROM delivery_zones WHERE is_active = 1 ORDER BY id')
    .all<{
      id: number;
      name: string;
      city: string | null;
      area_pattern: string | null;
      fee_pkr: number;
      min_order_pkr: number;
      estimated_minutes: number | null;
    }>();
  const normalize = (value: string) => value.trim().toLowerCase().replace(/\s+/g, ' ');
  const inputCity = normalize(city);

  return zones.find((zone) => {
    const zoneCity = normalize(zone.city || '');
    const cityMatch = !zoneCity || zoneCity === inputCity;
    const areaMatch =
      !zone.area_pattern ||
      area.trim().toLowerCase().includes(zone.area_pattern.trim().toLowerCase());
    return cityMatch && areaMatch;
  });
}

export async function validateCoupon(code: string, subtotal: number) {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return null;
  const coupon = await getDb()
    .prepare('SELECT * FROM coupons WHERE code = ? AND is_active = 1')
    .get<{
      id: number;
      code: string;
      type: 'percent' | 'fixed';
      value: number;
      min_order: number;
      usage_limit: number | null;
      used_count: number;
      starts_at: string | null;
      expires_at: string | null;
    }>(normalized);
  if (!coupon) throw new CartPricingError('That coupon code is not valid.');
  const now = Date.now();
  if (coupon.starts_at && new Date(coupon.starts_at).getTime() > now) throw new CartPricingError('This offer has not started yet.');
  if (coupon.expires_at && new Date(coupon.expires_at).getTime() < now) throw new CartPricingError('This offer has expired.');
  if (coupon.usage_limit !== null && coupon.used_count >= coupon.usage_limit) {
    throw new CartPricingError('This offer has reached its usage limit.');
  }
  if (subtotal < coupon.min_order) {
    throw new CartPricingError(`This offer needs a minimum order of ${coupon.min_order} PKR.`);
  }
  const discount = coupon.type === 'percent'
    ? round2((subtotal * Number(coupon.value)) / 100)
    : round2(Math.min(Number(coupon.value), subtotal));
  return { ...coupon, discount };
}

export async function finalizeTotals(
  priced: PricedCart,
  opts: { orderType: 'delivery' | 'pickup'; city: string; area: string; couponCode?: string },
): Promise<PricedCart> {
  const settings = await getSettings();
  let discount = 0;
  let couponCode: string | undefined;

  if (opts.couponCode) {
    const coupon = await validateCoupon(opts.couponCode, priced.subtotal);
    if (coupon) {
      discount = coupon.discount;
      couponCode = coupon.code;
    }
  }

  let deliveryFee = 0;
  if (opts.orderType === 'delivery') {
    const zone = await findDeliveryZone(opts.area, opts.city);
    if (!zone) {
      throw new CartPricingError(
        'No delivery zone matches your address yet. Please contact the business.',
      );
    }
    if (priced.subtotal < zone.min_order_pkr) {
      throw new CartPricingError(`Minimum order for ${zone.name} is ${zone.min_order_pkr} PKR.`);
    }
    deliveryFee = Number(zone.fee_pkr) || 0;
  } else if (!settings.pickup_enabled) {
    throw new CartPricingError('Pickup is currently unavailable.');
  }

  const taxable = Math.max(0, round2(priced.subtotal - discount + deliveryFee));
  const tax = round2((taxable * Number(settings.tax_rate || 0)) / 100);
  const total = round2(taxable + tax);

  return {
    ...priced,
    discount,
    deliveryFee,
    tax,
    total,
    couponCode,
  };
}

export function generateOrderNumber(): string {
  const date = new Date();
  const stamp = businessDateKey(date).replaceAll('-', '');
  const random = Math.floor(1000 + Math.random() * 9000);
  return `MW-${stamp}-${random}`;
}
