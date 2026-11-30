'use client';

import Image from 'next/image';

export default function Mascot({
  size = 260,
  message,
  className = '',
  priority = false,
}: {
  size?: number;
  mood?: 'wave' | 'cheer' | 'chef' | 'thumbs' | 'point';
  message?: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <div className={`relative flex flex-col items-center ${className}`}>
      {message && (
        <div className="relative z-20 mb-[-8px] max-w-[240px] rotate-[-3deg] rounded-2xl border-[3px] border-chocolate bg-softwhite px-4 py-2 text-center font-display text-sm font-bold text-chocolate shadow-softsticker">
          {message}
          <span className="absolute -bottom-[13px] left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 border-b-[3px] border-r-[3px] border-chocolate bg-softwhite" />
        </div>
      )}
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <Image
          src="/brand/logo-circle.png"
          alt="Makai Wakai circular logo"
          fill
          priority={priority}
          sizes={`${size}px`}
          className="object-contain"
        />
      </div>
    </div>
  );
}
