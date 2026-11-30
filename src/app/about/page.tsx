import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Heart, Sparkles, Star } from 'lucide-react';
import PageHero from '@/components/PageHero';
import Mascot from '@/components/Mascot';
import { Kernel } from '@/components/CornDecor';
import { getFlavors } from '@/lib/catalog';
import { getSettings } from '@/lib/settings';

export const metadata: Metadata = {
  title: 'Our Story',
  description: 'Meet the five flavor personalities behind the Makai Wakai Corn Universe.',
};

export const dynamic = 'force-dynamic';

export default async function AboutPage() {
  const settings = await getSettings();
  const flavors = await getFlavors();

  return (
    <>
      <PageHero
        eyebrow="Our corn universe"
        title="ONE CORN. FIVE PERSONALITIES."
        description="A playful menu built around bold flavor characters — and a website that lets you discover, customize, order and track them."
        crumbs={[{ label: 'Our Story' }]}
      />

      <section className="relative overflow-hidden section-shell py-16">
        <Kernel className="kernel-a absolute left-2 top-10 h-14 w-10 opacity-70" />
        <Kernel className="kernel-b absolute right-4 top-32 h-16 w-12 opacity-70" />
        <div className="grid items-center gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="flex justify-center">
            <Mascot mood="wave" size={260} message="HI, I'M MAKAI!" />
          </div>
          <div>
            <span className="sticker-label">The idea</span>
            <h2 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-5xl">CORN WITH CHARACTER.</h2>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-chocolate/70">{settings.about_text}</p>
            <p className="mt-4 max-w-2xl text-chocolate/65">
              Every flavor has its own mood, its own colors and its own place in the universe. Browse them, build a bowl your way, and follow your order after checkout.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/menu" className="btn-primary">Explore the menu <ArrowRight size={17} /></Link>
              <Link href="/build-your-bowl" className="btn-outline">Build your bowl</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-cream/70 py-16">
        <div className="section-shell">
          <div className="text-center">
            <span className="sticker-label">The flavor universe</span>
            <h2 className="mt-4 font-display text-4xl font-bold sm:text-5xl">MEET THE CREW</h2>
            <p className="mx-auto mt-3 max-w-xl text-chocolate/65">Five confirmed flavor names. Product details and prices are entered by the business.</p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {flavors.map((flavor, index) => (
              <article key={flavor.id} className={`overflow-hidden rounded-[2.5rem] border-[3px] border-chocolate bg-softwhite shadow-softsticker ${index === flavors.length - 1 && flavors.length % 3 === 1 ? 'lg:col-start-2' : ''}`}>
                <div className="relative h-52" style={{ background: flavor.colors?.bg || '#FFF1C9' }}>
                  {flavor.image ? (
                    <Image src={flavor.image} alt={flavor.name} fill sizes="(max-width:640px) 100vw, 33vw" className="object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-7xl">🌶️</div>
                  )}
                  <span className="sticker-label absolute left-3 top-3" style={{ background: flavor.colors?.primary || '#FFC900' }}>
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>
                <div className="p-6">
                  <h3 className="font-display text-2xl font-bold">{flavor.name}</h3>
                  <p className="mt-1 text-sm font-bold text-flame">{flavor.tagline}</p>
                  <p className="mt-3 text-sm leading-relaxed text-chocolate/65">{flavor.description}</p>
                  <Link href={`/menu?flavor=${flavor.slug}`} className="mt-4 inline-flex items-center gap-1 text-sm font-bold underline">Find this flavor <ArrowRight size={14} /></Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-shell py-16">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { icon: Sparkles, title: 'Discover', text: 'Explore the flavor characters and find the mood that matches your craving.' },
            { icon: Heart, title: 'Customize', text: 'Build your bowl from real products, sizes and options configured by the business.' },
            { icon: Star, title: 'Follow along', text: 'Place your order and check its recorded status with your order number and phone.' },
          ].map((step) => (
            <div key={step.title} className="rounded-[2rem] border-[3px] border-chocolate bg-softwhite p-6 shadow-softsticker">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl border-[3px] border-chocolate bg-sunshine"><step.icon size={22} /></span>
              <h3 className="mt-4 font-display text-xl font-bold">{step.title}</h3>
              <p className="mt-2 text-sm text-chocolate/65">{step.text}</p>
            </div>
          ))}
        </div>
        <p className="mx-auto mt-10 max-w-3xl rounded-2xl border-2 border-dashed border-chocolate/25 p-5 text-center text-sm text-chocolate/60">
          Ingredients, allergens, nutrition and prices are shown only where the business has supplied confirmed information.
        </p>
      </section>
    </>
  );
}
