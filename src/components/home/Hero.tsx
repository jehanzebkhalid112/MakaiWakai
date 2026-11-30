'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Kernel, CheeseDrop } from '@/components/CornDecor';
import { useSettings } from '@/context/SettingsContext';

export default function Hero() {
  const { settings } = useSettings();
  const lines = settings.hero_headline.split('\n');

  return (
    <section id="home" className="relative overflow-hidden bg-sunshine pt-6">
      <div className="pointer-events-none absolute inset-0 noise" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-32 -top-32 h-[32rem] w-[32rem] rounded-full border-[20px] border-cheese/40" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-40 top-32 h-[30rem] w-[30rem] rounded-blob bg-cream/30 blur-2xl" aria-hidden="true" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-64 w-64 rounded-blob2 bg-flame/10 blur-3xl" aria-hidden="true" />

      <Kernel className="kernel-a absolute left-[6%] top-[18%] h-10 w-8 opacity-80" />
      <Kernel className="kernel-b absolute right-[10%] top-[12%] h-12 w-10 opacity-70" color="#FFE15A" />
      <Kernel className="kernel-a absolute bottom-[18%] left-[22%] h-8 w-6 opacity-60" color="#FFB800" />
      <Kernel className="kernel-b absolute right-[24%] top-[58%] h-9 w-7 opacity-70" />
      <CheeseDrop className="drip absolute left-[16%] top-[10%] h-8 w-5" />
      <CheeseDrop className="drip absolute right-[18%] top-[70%] h-7 w-4 [animation-delay:-1.3s]" />

      <div className="section-shell relative z-10 grid items-center gap-10 py-14 lg:grid-cols-[1.1fr_0.9fr] lg:py-20">
        <div className="text-center lg:text-left">
          <span className="sticker-label mb-5 animate-wiggle bg-chocolate text-sunshine">
            ✨ Welcome to the Corn Universe
          </span>
          <h1 className="font-display text-[clamp(2.9rem,8vw,6.4rem)] font-bold leading-[0.92] text-chocolate">
            {lines.map((line, index) => (
              <span key={line + index} className="block">
                {line}
                {index === lines.length - 1 && <span className="ml-2 inline-block animate-wiggle">🌽</span>}
              </span>
            ))}
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base font-semibold leading-relaxed text-chocolate/75 sm:text-lg lg:mx-0">
            {settings.hero_subtext}
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
            <Link href="/menu" className="btn-primary group text-base">
              {settings.primary_button_label} <ArrowRight size={18} className="transition group-hover:translate-x-1" />
            </Link>
            <Link href="#flavors" className="btn-outline text-base">EXPLORE OUR FLAVORS</Link>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-xs font-bold uppercase tracking-widest text-chocolate/60 lg:justify-start">
            <span className="flex items-center gap-1"><Sparkles size={14} /> Five flavor personalities</span>
            <span className="h-1 w-1 rounded-full bg-chocolate/40" />
            <span>Build your own bowl</span>
            <span className="h-1 w-1 rounded-full bg-chocolate/40" />
            <span>Order & track online</span>
          </div>
        </div>

        <div className="relative flex justify-center">
          <div className="relative flex h-[300px] w-[300px] items-center justify-center rounded-full border-[3px] border-chocolate bg-cream/45 sm:h-[380px] sm:w-[380px] lg:h-[440px] lg:w-[440px]">
            <div className="absolute inset-0 z-10 overflow-hidden rounded-full">
              <Image
                src="/brand/logo-circle.png"
                alt="Makai Wakai"
                fill
                priority
                sizes="(max-width: 640px) 294px, (max-width: 1024px) 374px, 434px"
                className="object-cover"
              />
            </div>
            <span className="absolute -top-5 left-1/2 z-20 -translate-x-1/2 rotate-[-3deg] rounded-2xl border-[3px] border-chocolate bg-softwhite px-3 py-1 font-display text-xs font-bold shadow-softsticker sm:-top-6 sm:text-sm">HEY! HUNGRY?</span>
            <span className="absolute -left-4 top-10 z-20 rotate-[-8deg] rounded-full border-2 border-chocolate bg-cheese px-3 py-1 font-display text-xs font-bold shadow-hard sm:-left-8">5 FLAVORS!</span>
            <span className="absolute -right-3 bottom-16 z-20 rotate-[6deg] rounded-full border-2 border-chocolate bg-softwhite px-3 py-1 font-display text-xs font-bold shadow-hard sm:-right-6">100% GOOD VIBES</span>
          </div>
        </div>
      </div>

      <div className="relative h-14 w-full overflow-hidden leading-none" aria-hidden="true">
        <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="h-full w-full">
          <path d="M0,40 C240,90 480,0 720,40 C960,80 1200,0 1440,40 L1440,80 L0,80 Z" fill="#FFF1C9" />
        </svg>
      </div>
    </section>
  );
}
