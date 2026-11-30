'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Camera, Globe, Mail, MapPin, Phone } from 'lucide-react';
import { useSettings } from '@/context/SettingsContext';
import { WaveDivider } from './CornDecor';

const QUICK = [
  { label: 'Home', href: '/' },
  { label: 'Explore Menu', href: '/menu' },
  { label: 'Build Your Bowl', href: '/build-your-bowl' },
  { label: 'Offers', href: '/offers' },
  { label: 'Track Order', href: '/track' },
  { label: 'Contact', href: '/contact' },
];

const LEGAL = [
  { label: 'Privacy Policy', href: '/legal/privacy' },
  { label: 'Terms & Conditions', href: '/legal/terms' },
  { label: 'Refund Policy', href: '/legal/refund' },
  { label: 'Cancellation Policy', href: '/legal/cancellation' },
  { label: 'Delivery Policy', href: '/legal/delivery' },
  { label: 'Allergen Information', href: '/legal/allergens' },
];

export default function Footer() {
  const { settings } = useSettings();
  const hours = Object.entries(settings.opening_hours || {});

  return (
    <footer className="relative mt-24 bg-chocolate text-cream">
      <WaveDivider fill="#FFF1C9" />
      <div className="section-shell pb-28 pt-10 lg:pb-16">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <div className="flex items-center gap-3">
              <Image
                src="/brand/logo-circle.png"
                alt="Makai Wakai"
                width={56}
                height={56}
                className="h-14 w-14 object-contain"
              />
              <p className="max-w-[220px] font-display text-xs uppercase tracking-widest text-cream/60">{settings.slogan}</p>
            </div>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-cream/75">{settings.footer_text}</p>
            <div className="mt-5 flex gap-2">
              {settings.instagram_url && (
                <a href={settings.instagram_url} target="_blank" rel="noreferrer" aria-label="Instagram" className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-sunshine/50 text-sunshine transition hover:bg-sunshine hover:text-chocolate">
                  <Camera size={18} />
                </a>
              )}
              {settings.facebook_url && (
                <a href={settings.facebook_url} target="_blank" rel="noreferrer" aria-label="Facebook" className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-sunshine/50 text-sunshine transition hover:bg-sunshine hover:text-chocolate">
                  <Globe size={18} />
                </a>
              )}
              {settings.contact_email && (
                <a href={`mailto:${settings.contact_email}`} aria-label="Email" className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-sunshine/50 text-sunshine transition hover:bg-sunshine hover:text-chocolate">
                  <Mail size={18} />
                </a>
              )}
            </div>
          </div>

          <div>
            <p className="mb-4 font-display text-lg font-bold text-sunshine">Explore</p>
            <ul className="space-y-2 text-sm text-cream/75">
              {QUICK.map((link) => (
                <li key={link.href}><Link href={link.href} className="hover:text-sunshine">{link.label}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mb-4 font-display text-lg font-bold text-sunshine">Policies</p>
            <ul className="space-y-2 text-sm text-cream/75">
              {LEGAL.map((link) => (
                <li key={link.href}><Link href={link.href} className="hover:text-sunshine">{link.label}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mb-4 font-display text-lg font-bold text-sunshine">Find us</p>
            <ul className="space-y-3 text-sm text-cream/75">
              {settings.contact_phone && (
                <li className="flex items-start gap-2"><Phone size={16} className="mt-0.5 shrink-0 text-sunshine" /><a href={`tel:${settings.contact_phone}`}>{settings.contact_phone}</a></li>
              )}
              {settings.contact_email && (
                <li className="flex items-start gap-2"><Mail size={16} className="mt-0.5 shrink-0 text-sunshine" /><a href={`mailto:${settings.contact_email}`}>{settings.contact_email}</a></li>
              )}
              {settings.contact_address && (
                <li className="flex items-start gap-2"><MapPin size={16} className="mt-0.5 shrink-0 text-sunshine" /><span>{settings.contact_address}</span></li>
              )}
              {!settings.contact_phone && !settings.contact_email && !settings.contact_address && (
                <li className="rounded-2xl border border-dashed border-sunshine/40 p-3 text-xs">Contact details will appear here once the business adds them in Settings.</li>
              )}
            </ul>
            <div className="mt-5">
              <p className="font-display text-sm font-bold text-sunshine">Opening hours</p>
              <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-cream/70">
                {hours.map(([day, time]) => (
                  <div key={day} className="flex justify-between gap-2">
                    <span>{day.slice(0, 3)}</span><span>{time}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-cream/15 pt-6 text-xs text-cream/55 sm:flex-row">
          <p>© {new Date().getFullYear()} MAKAI WAKAI. All rights reserved.</p>
          <div className="flex items-center gap-3">
            <span>Made with corn, cheese & happiness</span>
            <Image
              src="/brand/logo-circle.png"
              alt=""
              width={36}
              height={36}
              className="h-9 w-9 object-contain"
            />
          </div>
        </div>
      </div>
    </footer>
  );
}
