'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Camera } from 'lucide-react';
import { useSettings } from '@/context/SettingsContext';

const TILES = [
  { src: '/brand/logo-circle.png', label: 'Makai Wakai logo', span: 'col-span-2 row-span-2', contain: true },
  { src: '/flavors/cheezilla.jpg', label: 'Cheezilla', contain: false },
  { src: '/flavors/creamora.jpg', label: 'Creamora', contain: false },
  { src: '/flavors/bbq-blaze.jpg', label: 'BBQ Blaze', contain: false },
  { src: '/flavors/sweet-n-sour.jpg', label: 'Sweet N Sour', contain: false },
  { src: '/flavors/chicken-inferno.jpg', label: 'Chicken Inferno', contain: false },
  { src: '/flavors/corn-delight.jpg', label: 'Corn Delight', contain: false },
];

export default function SocialGallery() {
  const { settings } = useSettings();
  const instagram = settings.instagram_url;

  return (
    <section className="bg-chocolate py-20 text-cream">
      <div className="section-shell">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="sticker-label bg-sunshine">Community</span>
            <h2 className="mt-4 font-display text-4xl font-bold sm:text-5xl">SPREAD THE MAKAI WAKAI LOVE!</h2>
            <p className="mt-3 max-w-xl text-cream/65">
              A look at the brand world we&apos;re building. Customer photos and behind-the-scenes posts will appear once the real account is connected.
            </p>
          </div>
          {instagram ? (
            <a href={instagram} target="_blank" rel="noreferrer" className="btn-primary">
              <Camera size={18} /> FOLLOW OUR CORN-ER!
            </a>
          ) : (
            <span className="rounded-full border-2 border-dashed border-sunshine/50 px-4 py-2 text-xs font-bold uppercase tracking-wide text-sunshine/70">
              Instagram link to be added by admin
            </span>
          )}
        </div>

        <div className="mt-10 grid auto-rows-[130px] grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {TILES.map((tile) => (
            <figure key={tile.src} className={`group relative overflow-hidden rounded-3xl border-[3px] border-sunshine/60 ${tile.span}`}>
              <Image
                src={tile.src}
                alt={tile.label}
                fill
                sizes="(max-width:640px) 50vw, 25vw"
                className={`transition duration-500 ${tile.contain ? 'object-contain p-3' : 'object-cover group-hover:scale-110'}`}
              />
              <figcaption className="absolute bottom-2 left-2 rounded-full border-2 border-chocolate bg-softwhite px-2 py-1 text-[10px] font-bold text-chocolate">
                {tile.label}
              </figcaption>
            </figure>
          ))}
          <div className="flex flex-col items-center justify-center rounded-3xl border-[3px] border-dashed border-sunshine/60 p-4 text-center">
            <Camera className="text-sunshine" size={28} />
            <p className="mt-2 text-xs font-bold uppercase tracking-wide text-sunshine">Your moments here soon</p>
          </div>
        </div>
        <p className="mt-4 text-center text-xs text-cream/45">No fake social posts are shown. Only brand-owned imagery until a real feed is connected.</p>
      </div>
    </section>
  );
}
