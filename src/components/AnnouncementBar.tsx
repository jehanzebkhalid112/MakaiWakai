'use client';

import { Sparkles } from 'lucide-react';
import { useSettings } from '@/context/SettingsContext';

export default function AnnouncementBar() {
  const { settings } = useSettings();
  if (!settings.announcement) return null;
  return (
    <div className="flex items-center justify-center gap-2 bg-chocolate px-4 py-2 text-center text-[11px] font-bold uppercase tracking-wider text-cream sm:text-xs">
      <Sparkles size={14} className="shrink-0 text-sunshine" />
      <span>{settings.announcement}</span>
    </div>
  );
}
