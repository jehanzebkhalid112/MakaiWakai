import type { Metadata } from 'next';
import PageHero from '@/components/PageHero';
import BuildYourBowl from '@/components/BuildYourBowl';
import { getOptionGroups, getVariants, listProducts } from '@/lib/catalog';

export const metadata: Metadata = {
  title: 'Build Your Own Makai',
  description: 'Customize your own corn bowl with real options and a live price preview.',
};

export const dynamic = 'force-dynamic';

export default async function BuildPage() {
  const products = await Promise.all((await listProducts({ available: true })).map(async (product) => ({
    ...product,
    variants: await getVariants(product.id),
    optionGroups: await getOptionGroups(product.id),
  })));

  return (
    <>
      <PageHero
        eyebrow="Make it yours"
        title="BUILD YOUR OWN MAKAI!"
        description="Choose a base, pick your flavor, add approved options and watch your price update live."
        crumbs={[{ label: 'Build Your Bowl' }]}
      />
      {products.length === 0 ? (
        <div className="section-shell py-16">
          <p className="rounded-[2rem] border-[3px] border-dashed border-chocolate p-8 text-center">No products are available to customize yet.</p>
        </div>
      ) : (
        <BuildYourBowl products={products} />
      )}
    </>
  );
}
