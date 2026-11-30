'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, Shuffle } from 'lucide-react';
import { useToast } from '@/context/ToastContext';

const MOODS = [
  { key: 'cheesy', label: 'I LOVE CHEESE', emoji: '🧀' },
  { key: 'creamy', label: 'GIVE ME CREAMY', emoji: '🥛' },
  { key: 'smoky', label: 'I WANT BBQ', emoji: '🔥' },
  { key: 'sweet-tangy', label: 'SWEET AND TANGY', emoji: '🍋' },
  { key: 'spicy', label: 'BRING THE HEAT', emoji: '🌶️' },
  { key: 'classic', label: 'KEEP IT CLASSIC', emoji: '🌽' },
];

export interface MoodProduct {
  id: number;
  name: string;
  slug: string;
  image: string;
  moodKey: string;
  price: number | null;
}

export default function MoodSelector({ products }: { products: MoodProduct[] }) {
  const [selected, setSelected] = useState<string | null>(null);
  const { notify } = useToast();

  const match = selected ? products.find((p) => p.moodKey === selected) : null;
  const available = products.filter((p) => p.price !== null);

  const surprise = () => {
    if (!available.length) {
      notify('No products have confirmed prices yet.', 'info');
      return;
    }
    const pick = available[Math.floor(Math.random() * available.length)];
    setSelected(pick.moodKey);
    notify(`Surprise! How about ${pick.name}?`);
  };

  return (
    <section className="bg-chocolate py-20 text-cream">
      <div className="section-shell grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-center">
        <div>
          <span className="sticker-label bg-sunshine">Flavor finder</span>
          <h2 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-5xl">
            WHAT&apos;S YOUR FLAVOR MOOD TODAY?
          </h2>
          <p className="mt-4 max-w-lg text-cream/70">
            Six moods. Six personalities. Tell us what you are craving and we will point you to your match.
          </p>
          <button type="button" onClick={surprise} className="btn-primary mt-6">
            <Shuffle size={18} /> SURPRISE MY TASTE BUDS!
          </button>
        </div>

        <div className="rounded-[2.5rem] border-[3px] border-sunshine bg-softwhite p-5 text-chocolate shadow-[0_10px_0_#FFC900]">
          <div className="grid gap-2 sm:grid-cols-2">
            {MOODS.map((mood) => (
              <button
                key={mood.key}
                type="button"
                onClick={() => setSelected(mood.key)}
                className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left font-display text-sm font-bold transition ${
                  selected === mood.key ? 'border-chocolate bg-sunshine shadow-hard' : 'border-chocolate/15 bg-cream/50 hover:border-chocolate'
                }`}
              >
                <span className="text-2xl">{mood.emoji}</span>{mood.label}
              </button>
            ))}
          </div>

          {match ? (
            <div className="animate-pop mt-5 flex items-center gap-4 rounded-2xl border-2 border-chocolate bg-cream p-4">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 border-chocolate bg-white">
                {match.image ? <img src={match.image} alt="" className="h-full w-full object-cover" /> : <span className="flex h-full items-center justify-center text-2xl">🌽</span>}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg font-bold">Your match: {match.name}</p>
                <p className="text-xs text-chocolate/60">{match.price === null ? 'Price to be set' : `${match.price} PKR`}</p>
              </div>
              <Link href={`/products/${match.slug}`} className="btn-brown btn-small justify-center"><ArrowRight size={16} /></Link>
            </div>
          ) : (
            <p className="mt-5 rounded-2xl border-2 border-dashed border-chocolate/25 p-4 text-center text-sm text-chocolate/60">
              Pick a mood to reveal your flavor match.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
