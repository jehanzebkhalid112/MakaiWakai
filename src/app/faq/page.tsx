import type { Metadata } from 'next';
import { HelpCircle } from 'lucide-react';
import PageHero from '@/components/PageHero';
import { getDb } from '@/lib/db';

export const metadata: Metadata = {
  title: 'Frequently Asked Questions',
  description: 'Real answers about ordering, tracking, pricing, payment, reviews and support.',
};

export const dynamic = 'force-dynamic';

interface Faq {
  id: number;
  question: string;
  answer: string;
  category: string;
  sort_order: number;
}

export default async function FaqPage() {
  const faqs = await getDb().prepare('SELECT * FROM faqs WHERE is_published = 1 ORDER BY sort_order, id').all() as Faq[];
  const categories = [...new Set(faqs.map((faq) => faq.category || 'General'))];

  return (
    <>
      <PageHero
        eyebrow="Good questions"
        title="FAQ CORNER"
        description="Straight answers about how this site actually works. No made-up promises."
        crumbs={[{ label: 'FAQ' }]}
      />
      <div className="section-shell py-12">
        {faqs.length === 0 ? (
          <div className="rounded-[2.5rem] border-[3px] border-dashed border-chocolate bg-cream/50 p-10 text-center">
            <HelpCircle className="mx-auto" size={36} />
            <h2 className="mt-4 font-display text-2xl font-bold">No FAQs published yet</h2>
            <p className="mt-2 text-sm text-chocolate/60">The business can add answers in the admin dashboard.</p>
          </div>
        ) : (
          <div className="mx-auto max-w-4xl space-y-10">
            {categories.map((category) => (
              <section key={category}>
                <h2 className="font-display text-2xl font-bold">{category}</h2>
                <div className="mt-4 space-y-3">
                  {faqs.filter((faq) => (faq.category || 'General') === category).map((faq) => (
                    <details key={faq.id} className="group rounded-[1.75rem] border-[3px] border-chocolate bg-softwhite p-5 shadow-softsticker">
                      <summary className="cursor-pointer list-none font-display text-lg font-bold marker:hidden">
                        <span className="flex items-center justify-between gap-3">
                          {faq.question}
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-chocolate bg-sunshine transition group-open:rotate-45">+</span>
                        </span>
                      </summary>
                      <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-chocolate/70">{faq.answer}</p>
                    </details>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
