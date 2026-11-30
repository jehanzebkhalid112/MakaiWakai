import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

export default function PageHero({
  eyebrow,
  title,
  description,
  crumbs = [],
}: {
  eyebrow: string;
  title: string;
  description?: string;
  crumbs?: { label: string; href?: string }[];
}) {
  return (
    <section className="relative overflow-hidden bg-sunshine pb-14 pt-10">
      <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border-[18px] border-cheese/50" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-32 left-1/4 h-72 w-72 rounded-blob bg-cream/50 blur-2xl" aria-hidden="true" />
      <div className="section-shell relative">
        {crumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1 text-xs font-bold uppercase tracking-wide text-chocolate/60">
            <Link href="/" className="hover:text-chocolate">Home</Link>
            {crumbs.map((crumb) => (
              <span key={crumb.label} className="flex items-center gap-1">
                <ChevronRight size={12} />
                {crumb.href ? <Link href={crumb.href} className="hover:text-chocolate">{crumb.label}</Link> : <span>{crumb.label}</span>}
              </span>
            ))}
          </nav>
        )}
        <span className="sticker-label bg-chocolate text-sunshine">{eyebrow}</span>
        <h1 className="mt-4 max-w-4xl font-display text-4xl font-bold leading-tight text-chocolate sm:text-6xl">{title}</h1>
        {description && <p className="mt-4 max-w-2xl text-base font-semibold text-chocolate/70">{description}</p>}
      </div>
      <div className="relative mt-10 h-8 w-full overflow-hidden leading-none" aria-hidden="true">
        <svg viewBox="0 0 1440 60" preserveAspectRatio="none" className="h-full w-full">
          <path d="M0,30 C360,70 1080,0 1440,30 L1440,60 L0,60 Z" fill="#FFFCF5" />
        </svg>
      </div>
    </section>
  );
}
