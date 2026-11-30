export const LEGAL_PAGES = [
  { slug: 'privacy', title: 'Privacy Policy' },
  { slug: 'terms', title: 'Terms & Conditions' },
  { slug: 'refund', title: 'Refund Policy' },
  { slug: 'cancellation', title: 'Cancellation Policy' },
  { slug: 'delivery', title: 'Delivery Policy' },
  { slug: 'allergens', title: 'Allergen Information' },
] as const;

export type LegalSlug = (typeof LEGAL_PAGES)[number]['slug'];

export function isLegalSlug(value: string): value is LegalSlug {
  return LEGAL_PAGES.some((page) => page.slug === value);
}

export function legalTitle(value: string): string {
  return LEGAL_PAGES.find((page) => page.slug === value)?.title || 'Policy';
}
