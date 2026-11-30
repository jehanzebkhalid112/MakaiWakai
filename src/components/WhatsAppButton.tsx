'use client';

import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import { useSettings } from '@/context/SettingsContext';

export default function WhatsAppButton() {
  const { settings } = useSettings();
  const digits = settings.whatsapp_number.replace(/[^\d]/g, '');

  return (
    <Link
      href={digits ? `https://wa.me/${digits}?text=${encodeURIComponent('Hi Makai Wakai! I have a question.')}` : '/contact'}
      target={digits ? '_blank' : undefined}
      rel={digits ? 'noopener noreferrer' : undefined}
      aria-label={digits ? 'Chat with Makai Wakai on WhatsApp' : 'Contact Makai Wakai'}
      className="fixed bottom-20 right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full border-[3px] border-chocolate bg-[#25D366] text-white shadow-sticker transition hover:-translate-y-1 lg:bottom-6 lg:right-6 lg:h-14 lg:w-14"
    >
      <MessageCircle size={24} fill="currentColor" />
    </Link>
  );
}
