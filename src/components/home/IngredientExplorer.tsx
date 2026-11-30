'use client';

import { useState } from 'react';
import { Kernel } from '@/components/CornDecor';

const INGREDIENTS = [
  { emoji: '🌽', name: 'Corn', desc: 'The star of the show. Simple, golden and ready for flavor.', color: 'bg-sunshine', pos: 'left-[6%] top-[8%]' },
  { emoji: '🧀', name: 'Cheese', desc: 'Melty, bold and unapologetically cheesy.', color: 'bg-cheese', pos: 'left-[30%] top-[2%]' },
  { emoji: '🍗', name: 'Chicken', desc: 'A savory addition used in our chicken-inspired flavor.', color: 'bg-[#FFD9A8]', pos: 'right-[24%] top-[12%]' },
  { emoji: '🥛', name: 'Creamy sauces', desc: 'Smooth and comforting, the heart of Creamora.', color: 'bg-softwhite', pos: 'right-[5%] top-[36%]' },
  { emoji: '🌶️', name: 'Spices', desc: 'The personality behind every bold flavor.', color: 'bg-[#FFB49E]', pos: 'left-[14%] bottom-[10%]' },
  { emoji: '✨', name: 'Toppings', desc: 'The finishing touches that make each bite fun.', color: 'bg-[#FFE8A8]', pos: 'right-[18%] bottom-[6%]' },
];

export default function IngredientExplorer() {
  const [active, setActive] = useState(0);

  return (
    <section id="experience" className="relative bg-cream py-20">
      <div className="section-shell grid items-center gap-12 lg:grid-cols-2">
        <div>
          <span className="sticker-label">The experience</span>
          <h2 className="mt-4 font-display text-4xl font-bold leading-tight text-chocolate sm:text-5xl">
            WELCOME TO OUR <span className="text-flame">CORN-ER</span> OF HAPPINESS!
          </h2>
          <p className="mt-5 max-w-lg text-base font-semibold leading-relaxed text-chocolate/70">
            Makai Wakai is built around one simple idea: take corn, add personality, and turn every bite into a tiny celebration.
            Explore the pieces that make our world delicious.
          </p>
          <div className="mt-8 rounded-3xl border-[3px] border-chocolate bg-softwhite p-5 shadow-softsticker">
            <p className="font-display text-xl font-bold">{INGREDIENTS[active].name}</p>
            <p className="mt-1 text-sm text-chocolate/65">{INGREDIENTS[active].desc}</p>
          </div>
        </div>

        <div className="relative h-[380px] sm:h-[440px]">
          <div className="absolute inset-[12%] rounded-blob border-[3px] border-dashed border-chocolate/25 bg-sunshine/25" aria-hidden="true" />
          <Kernel className="kernel-a absolute left-1/2 top-1/2 h-10 w-8 -translate-x-1/2 opacity-70" />
          {INGREDIENTS.map((item, index) => (
            <button
              key={item.name}
              type="button"
              onMouseEnter={() => setActive(index)}
              onFocus={() => setActive(index)}
              onClick={() => setActive(index)}
              aria-label={`Learn about ${item.name}`}
              className={`absolute flex h-20 w-20 items-center justify-center rounded-full border-[3px] border-chocolate text-3xl shadow-hard transition-all duration-300 hover:z-10 hover:scale-110 sm:h-24 sm:w-24 sm:text-4xl ${item.color} ${item.pos} ${
                active === index ? 'z-10 scale-110 ring-4 ring-chocolate/20' : ''
              }`}
            >
              <span aria-hidden="true">{item.emoji}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
