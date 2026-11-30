'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Heart, Home, ShoppingBag, UserRound, UtensilsCrossed } from 'lucide-react';
import { useCart } from '@/context/CartContext';

const ITEMS = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/menu', label: 'Menu', icon: UtensilsCrossed },
  { href: '/account#favorites', label: 'Favorites', icon: Heart },
  { href: '/cart', label: 'Cart', icon: ShoppingBag },
  { href: '/account', label: 'Account', icon: UserRound },
];

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { totalItems } = useCart();

  return (
    <nav
      aria-label="Quick navigation"
      className="fixed bottom-0 left-0 right-0 z-40 border-t-[3px] border-chocolate bg-softwhite/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg lg:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5">
        {ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href.split('#')[0] && label !== 'Favorites';
          return (
            <Link
              key={label}
              href={href}
              className={`flex flex-col items-center gap-0.5 py-2 text-[10px] font-bold uppercase tracking-wide transition ${
                active ? 'text-chocolate' : 'text-chocolate/55'
              }`}
            >
              <span className="relative">
                <Icon size={20} />
                {label === 'Cart' && totalItems > 0 && (
                  <span className="absolute -right-2 -top-1.5 rounded-full bg-flame px-1 text-[9px] text-white">{totalItems}</span>
                )}
              </span>
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
