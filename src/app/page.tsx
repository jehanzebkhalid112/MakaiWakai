import Link from 'next/link';
import { ArrowRight, ChefHat, Check, CupSoda, Flame, Sparkles } from 'lucide-react';
import Hero from '@/components/home/Hero';
import IngredientExplorer from '@/components/home/IngredientExplorer';
import FlavorShowcase, { type FlavorCardData } from '@/components/home/FlavorShowcase';
import MoodSelector, { type MoodProduct } from '@/components/home/MoodSelector';
import ProductRail from '@/components/home/ProductRail';
import WhyMakai from '@/components/home/WhyMakai';
import OffersRail from '@/components/home/OffersRail';
import ReviewsRail from '@/components/home/ReviewsRail';
import SocialGallery from '@/components/home/SocialGallery';
import NewsletterForm from '@/components/NewsletterForm';
import { getFlavors, getOptionGroups, getProductBySlug, getVariants, listProducts } from '@/lib/catalog';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [flavors, allProducts, bestsellers] = await Promise.all([
    getFlavors(true),
    listProducts({ available: false }),
    listProducts({ bestseller: true }),
  ]);

  const flavorItems: FlavorCardData[] = await Promise.all(flavors.map(async (flavor) => {
    const product = await getProductBySlug(flavor.slug);
    return {
      flavor,
      product,
      variants: product ? await getVariants(product.id) : [],
      optionGroups: product ? await getOptionGroups(product.id) : [],
    };
  }));

  const moodProducts: MoodProduct[] = flavors.flatMap((flavor) => {
    const product = allProducts.find((item) => item.flavor_id === flavor.id);
    return product ? [{
      id: product.id,
      name: product.name,
      slug: product.slug,
      image: product.image || flavor.image,
      moodKey: flavor.mood_key,
      price: product.price_pkr,
    }] : [];
  });

  const steps = [
    { icon: CupSoda, title: 'Pick your base', text: 'Start with the corn creation you love.' },
    { icon: Flame, title: 'Choose your flavor', text: 'Cheesy, creamy, smoky, tangy, fiery or classic.' },
    { icon: Sparkles, title: 'Make it yours', text: 'Add the options that are actually available.' },
    { icon: ChefHat, title: 'Review & order', text: 'See your price update live, then add to cart.' },
  ];

  return (
    <>
      <Hero />
      <IngredientExplorer />
      <FlavorShowcase items={flavorItems} />

      <section className="relative overflow-hidden bg-cream py-20">
        <div className="section-shell grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <span className="sticker-label">Signature feature</span>
            <h2 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-5xl">BUILD YOUR OWN MAKAI!</h2>
            <p className="mt-4 max-w-lg text-chocolate/70">
              A little corn, a lot of imagination. Our builder walks you through every choice and shows the price as you go.
              Only options approved by the business can be selected.
            </p>
            <Link href="/build-your-bowl" className="btn-primary mt-6">Start building <ArrowRight size={18} /></Link>
          </div>
          <ol className="grid gap-3 sm:grid-cols-2">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <li key={step.title} className="relative rounded-[2rem] border-[3px] border-chocolate bg-softwhite p-5 shadow-softsticker">
                  <span className="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full border-2 border-chocolate bg-sunshine text-sm font-black">{index + 1}</span>
                  <Icon size={26} />
                  <p className="mt-3 font-display text-lg font-bold">{step.title}</p>
                  <p className="mt-1 text-sm text-chocolate/60">{step.text}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <MoodSelector products={moodProducts} />
      <ProductRail products={bestsellers} />
      <WhyMakai />
      <OffersRail />
      <ReviewsRail />
      <SocialGallery />
      <NewsletterForm />

      <section className="bg-softwhite py-12">
        <div className="section-shell flex flex-col items-center justify-between gap-4 rounded-[2rem] border-[3px] border-dashed border-chocolate bg-cream/50 p-6 text-center sm:flex-row sm:text-left">
          <div className="flex items-center gap-3">
            <Check className="text-emerald-600" />
            <p className="font-display font-bold">Ready for your next delicious adventure?</p>
          </div>
          <Link href="/menu" className="btn-brown">EXPLORE THE FULL MENU <ArrowRight size={17} /></Link>
        </div>
      </section>
    </>
  );
}
