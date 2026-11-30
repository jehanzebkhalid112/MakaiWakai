import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FileWarning, FileText } from 'lucide-react';
import PageHero from '@/components/PageHero';
import { getDb } from '@/lib/db';
import { isLegalSlug, legalTitle, LEGAL_PAGES } from '@/lib/legal';
import { formatDate } from '@/lib/dates';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: isLegalSlug(slug) ? legalTitle(slug) : 'Policy' };
}

export const dynamic = 'force-dynamic';

export default async function LegalPage({ params }: Props) {
  const { slug } = await params;
  if (!isLegalSlug(slug)) notFound();
  const row = await getDb().prepare('SELECT title, body, updated_at FROM legal_pages WHERE slug = ?').get(slug) as
    | { title: string; body: string; updated_at: string }
    | undefined;
  const title = row?.title || legalTitle(slug);

  return (
    <>
      <PageHero eyebrow="Policies" title={title.toUpperCase()} description="Official policy text published by the business." crumbs={[{ label: 'Policies' }, { label: title }]} />
      <div className="section-shell grid gap-8 py-12 lg:grid-cols-[1fr_260px]">
        <article className="rounded-[2.5rem] border-[3px] border-chocolate bg-softwhite p-6 shadow-softsticker sm:p-8">
          {row?.body?.trim() ? (
            <>
              <div className="whitespace-pre-wrap text-sm leading-7 text-chocolate/80">{row.body}</div>
              {row.updated_at && <p className="mt-8 border-t-2 border-chocolate/15 pt-4 text-xs text-chocolate/50">Last updated: {formatDate(row.updated_at)}</p>}
            </>
          ) : (
            <div className="rounded-[2rem] border-[3px] border-dashed border-chocolate/25 bg-cream/50 p-8 text-center">
              <FileWarning className="mx-auto text-flame" size={38} />
              <h2 className="mt-4 font-display text-2xl font-bold">This policy has not been published yet</h2>
              <p className="mx-auto mt-2 max-w-lg text-sm text-chocolate/65">
                We will not invent legal terms. The business must add the approved text for this page in the admin dashboard.
              </p>
              <Link href="/contact" className="btn-outline btn-small mt-5">Ask the business</Link>
            </div>
          )}
        </article>
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-[2rem] border-[3px] border-chocolate bg-sunshine p-5">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold"><FileText size={18} /> All policies</h2>
            <ul className="mt-3 space-y-2 text-sm font-semibold">
              {LEGAL_PAGES.map((page) => (
                <li key={page.slug}>
                  <Link href={`/legal/${page.slug}`} className={`block rounded-xl px-3 py-2 ${page.slug === slug ? 'bg-chocolate text-sunshine' : 'hover:bg-white'}`}>
                    {page.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </>
  );
}
