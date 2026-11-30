import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProductDetail from '@/components/products/ProductDetail';
import { getDb } from '@/lib/db';
import { getOptionGroups, getProductBySlug, getRelatedProducts, getVariants } from '@/lib/catalog';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProductBySlug((await params).slug);
  return {
    title: product?.name || 'Product',
    description: product?.short_description || 'A Makai Wakai flavor.',
    openGraph: { images: product?.image ? [product.image] : ['/brand/logo-circle.png'] },
  };
}

export const dynamic = 'force-dynamic';

export default async function ProductPage({ params }: Props) {
  const product = await getProductBySlug((await params).slug);
  if (!product) notFound();

  const reviews = await getDb()
    .prepare("SELECT id, display_name, rating, title, body, created_at FROM reviews WHERE product_id = ? AND status = 'approved' ORDER BY created_at DESC")
    .all(product.id) as { id: number; display_name: string; rating: number; title: string | null; body: string; created_at: string }[];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: product.image || '/brand/logo-circle.png',
    description: product.short_description || product.name,
    brand: { '@type': 'Brand', name: 'Makai Wakai' },
    ...(product.price_pkr !== null ? { offers: { '@type': 'Offer', price: product.price_pkr, priceCurrency: 'PKR', availability: product.is_available ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' } } : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ProductDetail
        product={product}
        variants={await getVariants(product.id)}
        optionGroups={await getOptionGroups(product.id)}
        reviews={reviews}
        related={await getRelatedProducts(product)}
      />
    </>
  );
}
