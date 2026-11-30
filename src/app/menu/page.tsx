import type { Metadata } from 'next';
import PageHero from '@/components/PageHero';
import MenuExplorer from '@/components/menu/MenuExplorer';
import { getCategories, getFlavors, getOptionGroups, getVariants, listProducts } from '@/lib/catalog';

export const metadata: Metadata = {
  title: 'Explore Menu',
  description: 'Browse every Makai Wakai flavor, filter by category and build your perfect corn order.',
};

export const dynamic = 'force-dynamic';

export default async function MenuPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const products = await Promise.all((await listProducts()).map(async (product) => ({
    ...product,
    variants: await getVariants(product.id),
    hasRequiredOptions: (await getOptionGroups(product.id)).some((group) => group.is_required),
  })));

  return (
    <>
      <PageHero
        eyebrow="The full menu"
        title="EXPLORE THE WORLD OF FLAVORS!"
        description="Search, filter and discover every corn creation. Prices and options are managed by the business."
        crumbs={[{ label: 'Menu' }]}
      />
      <MenuExplorer products={products} categories={await getCategories()} flavors={await getFlavors()} initialQuery={q || ''} />
    </>
  );
}
