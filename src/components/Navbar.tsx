'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Heart, Menu, Search, ShoppingBag, UserRound, X } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useSettings } from '@/context/SettingsContext';

const LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Explore Menu', href: '/menu' },
  { label: 'Our Story', href: '/about' },
  { label: 'Build Your Bowl', href: '/build-your-bowl' },
  { label: 'Offers', href: '/offers' },
  { label: 'Contact', href: '/contact' },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const { totalItems, openCart } = useCart();
  const { settings } = useSettings();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    router.push(query.trim() ? `/menu?q=${encodeURIComponent(query.trim())}` : '/menu');
    setSearchOpen(false);
    setQuery('');
  };

  const isAdmin = pathname.startsWith('/admin');

  return (
    <>
      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled ? 'bg-softwhite/95 shadow-[0_8px_30px_rgba(64,26,10,0.12)] backdrop-blur-lg' : 'bg-transparent'
        }`}
      >
        <div className="section-shell">
          <div
            className={`mt-3 flex items-center justify-between gap-3 rounded-[2rem] border-[3px] border-chocolate bg-softwhite/95 px-3 py-2 shadow-softsticker backdrop-blur-md sm:px-4 ${
              isAdmin ? 'border-chocolate/20' : ''
            }`}
          >
            <Link href="/" className="flex shrink-0 items-center" aria-label="Makai Wakai home">
              <Image
                src="/brand/logo-circle.png"
                alt="Makai Wakai"
                width={44}
                height={44}
                priority
                className="h-11 w-11 object-contain"
              />
            </Link>

            <nav className="hidden items-center gap-1 xl:flex" aria-label="Main navigation">
              {LINKS.map((link) => {
                const active = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`rounded-full px-3 py-2 font-display text-[13px] font-bold uppercase tracking-wide transition ${
                      active ? 'bg-sunshine text-chocolate' : 'text-chocolate/75 hover:bg-cream hover:text-chocolate'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Search products"
                className="hidden h-10 w-10 items-center justify-center rounded-full border-2 border-chocolate/20 text-chocolate transition hover:bg-sunshine sm:flex"
              >
                <Search size={18} />
              </button>
              <Link
                href="/account"
                aria-label="My account"
                className="hidden h-10 w-10 items-center justify-center rounded-full border-2 border-chocolate/20 text-chocolate transition hover:bg-sunshine md:flex"
              >
                <UserRound size={18} />
              </Link>
              <Link
                href="/account#favorites"
                aria-label="Favorites"
                className="hidden h-10 w-10 items-center justify-center rounded-full border-2 border-chocolate/20 text-chocolate transition hover:bg-sunshine md:flex"
              >
                <Heart size={18} />
              </Link>
              <button
                type="button"
                onClick={openCart}
                aria-label={`Open cart with ${totalItems} items`}
                className="relative flex h-10 w-10 items-center justify-center rounded-full border-2 border-chocolate bg-chocolate text-cream transition hover:bg-chocolate-soft"
              >
                <ShoppingBag size={18} />
                {totalItems > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-chocolate bg-flame px-1 text-[10px] font-bold text-white">
                    {totalItems > 9 ? '9+' : totalItems}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setMenuOpen((value) => !value)}
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={menuOpen}
                className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-chocolate/20 text-chocolate xl:hidden"
              >
                {menuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>

          {menuOpen && (
            <nav className="animate-pop mt-2 rounded-3xl border-[3px] border-chocolate bg-softwhite p-3 shadow-sticker xl:hidden" aria-label="Mobile navigation">
              <div className="grid grid-cols-2 gap-2">
                {LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`rounded-2xl px-3 py-3 font-display text-sm font-bold transition ${
                      pathname === link.href ? 'bg-sunshine' : 'bg-cream/60 hover:bg-cream'
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
              <div className="mt-3 flex gap-2 md:hidden">
                <Link href="/account" className="btn-outline btn-small flex-1 justify-center">
                  <UserRound size={16} /> Account
                </Link>
                <Link href="/account#favorites" className="btn-outline btn-small flex-1 justify-center">
                  <Heart size={16} /> Favorites
                </Link>
              </div>
            </nav>
          )}
        </div>
      </header>

      {searchOpen && (
        <div className="fixed inset-0 z-[70] flex items-start justify-center bg-chocolate/50 px-4 pt-24 backdrop-blur-sm" onClick={() => setSearchOpen(false)}>
          <form onSubmit={submitSearch} onClick={(event) => event.stopPropagation()} className="animate-pop w-full max-w-xl rounded-3xl border-[3px] border-chocolate bg-softwhite p-5 shadow-sticker">
            <label className="label" htmlFor="global-search">Search the Corn Universe</label>
            <div className="flex gap-2">
              <input
                id="global-search"
                autoFocus
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Try Cheezilla, BBQ, combos..."
                className="field"
              />
              <button type="submit" className="btn-primary btn-small">Search</button>
            </div>
            <p className="mt-3 text-xs text-chocolate/60">{settings.site_name} menu search</p>
          </form>
        </div>
      )}
    </>
  );
}
