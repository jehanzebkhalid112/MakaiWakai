import Link from 'next/link';
import Mascot from '@/components/Mascot';
import PageHero from '@/components/PageHero';

export default function AuthShell({
  eyebrow,
  title,
  description,
  children,
  footer,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <>
      <PageHero eyebrow={eyebrow} title={title} description={description} crumbs={[{ label: title }]} />
      <div className="section-shell py-12">
        <div className="mx-auto grid max-w-5xl items-center gap-8 lg:grid-cols-[0.7fr_1fr]">
          <div className="hidden justify-center lg:flex">
            <Mascot mood="wave" size={260} message="GOOD TO SEE YOU!" />
          </div>
          <div className="rounded-[2.5rem] border-[3px] border-chocolate bg-softwhite p-6 shadow-softsticker sm:p-8">
            {children}
            {footer && <div className="mt-6 border-t-2 border-chocolate/10 pt-5 text-center text-sm text-chocolate/65">{footer}</div>}
          </div>
        </div>
        <p className="mt-6 text-center text-xs text-chocolate/50">
          By continuing, you agree to the <Link href="/legal/terms" className="underline">Terms</Link> and <Link href="/legal/privacy" className="underline">Privacy Policy</Link> published by the business.
        </p>
      </div>
    </>
  );
}
