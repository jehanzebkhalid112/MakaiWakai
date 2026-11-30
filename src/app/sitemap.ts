import type { MetadataRoute } from 'next';
import { getDb } from '@/lib/db';

const base = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPaths = [
    '', '/menu', '/build-your-bowl', '/about', '/contact', '/faq', '/offers', '/track',
    '/login', '/register', '/forgot-password', '/legal/privacy', '/legal/terms',
    '/legal/refund', '/legal/cancellation', '/legal/delivery', '/legal/allergens',
  ];
  const products = await getDb().prepare('SELECT slug, updated_at FROM products WHERE is_available = 1').all() as { slug: string; updated_at: string }[];

  return [
    ...staticPaths.map((path) => ({ url: `${base}${path}`, changeFrequency: 'weekly' as const, priority: path === '' ? 1 : 0.6 })),
    ...products.map((product) => ({
      url: `${base}/products/${product.slug}`,
      lastModified: new Date(product.updated_at),
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })),
  ];
}
