'use client';

import { useState } from 'react';
import { CheckCircle2, PackageCheck, ShoppingBag, Smile, Sparkles, Truck } from 'lucide-react';

const POINTS = [
  { icon: Sparkles, title: 'Creative corn flavors', text: 'Five distinct personalities built around one delicious ingredient.', color: 'bg-sunshine' },
  { icon: Smile, title: 'A fun food experience', text: 'Playful characters, surprises and little moments of joy.', color: 'bg-cheese' },
  { icon: ShoppingBag, title: 'Easy online ordering', text: 'Browse, customize, add to cart and check out without confusion.', color: 'bg-[#FFD9A8]' },
  { icon: Truck, title: 'Home delivery', text: 'Fresh corn delivered straight to your door.', color: 'bg-[#FFC9A8]' },
  { icon: CheckCircle2, title: 'Clear order tracking', text: 'Follow your real order status from received to delivered.', color: 'bg-[#FFE15A]' },
];

export default function WhyMakai() {
  const [active, setActive] = useState(0);
  const Icon = POINTS[active].icon;

  return (
    <section id="why" className="bg-softwhite py-20">
      <div className="section-shell">
        <div className="text-center">
          <span className="sticker-label">Why us</span>
          <h2 className="mt-4 font-display text-4xl font-bold sm:text-5xl">WHY EVERYONE LOVES OUR CORN!</h2>
        </div>
        <div className="mt-12 grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div className="relative flex h-80 items-center justify-center rounded-[3rem] border-[3px] border-chocolate bg-cream">
            <div className="absolute inset-6 rounded-blob border-2 border-dashed border-chocolate/20" aria-hidden="true" />
            <div className={`relative flex h-40 w-40 items-center justify-center rounded-full border-[3px] border-chocolate ${POINTS[active].color} shadow-sticker transition-all duration-300`}>
              <Icon size={72} className="text-chocolate" />
            </div>
            <span className="absolute bottom-8 left-8 text-4xl animate-float">🌽</span>
            <span className="absolute right-10 top-8 text-3xl animate-bob">🧀</span>
          </div>
          <div className="space-y-3">
            {POINTS.map((point, index) => {
              const PointIcon = point.icon;
              return (
                <button
                  key={point.title}
                  type="button"
                  onMouseEnter={() => setActive(index)}
                  onFocus={() => setActive(index)}
                  onClick={() => setActive(index)}
                  className={`flex w-full items-center gap-4 rounded-2xl border-[3px] p-4 text-left transition ${
                    active === index ? 'border-chocolate bg-sunshine shadow-hard' : 'border-chocolate/15 bg-cream/40 hover:border-chocolate/40'
                  }`}
                >
                  <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-chocolate ${point.color}`}>
                    <PointIcon size={22} />
                  </span>
                  <span>
                    <span className="block font-display text-lg font-bold">{point.title}</span>
                    <span className="block text-sm text-chocolate/60">{point.text}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
