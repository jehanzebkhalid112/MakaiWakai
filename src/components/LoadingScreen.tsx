'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

const KEY = 'mw-loaded-once';

export default function LoadingScreen() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem(KEY)) return;
    setVisible(true);
    const timer = setTimeout(() => {
      setVisible(false);
      sessionStorage.setItem(KEY, '1');
    }, 850);
    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-sunshine" role="status" aria-live="polite">
      <Image
        src="/brand/logo-circle.png"
        alt="Makai Wakai"
        width={160}
        height={160}
        priority
        className="h-40 w-40 object-contain"
      />
      <p className="mt-4 font-display text-xl font-bold uppercase tracking-widest text-chocolate">
        Popping up something delicious...
      </p>
      <div className="mt-4 flex gap-1.5">
        <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-chocolate [animation-delay:-0.2s]" />
        <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-chocolate [animation-delay:-0.1s]" />
        <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-chocolate" />
      </div>
    </div>
  );
}
