import Link from 'next/link';
import Mascot from '@/components/Mascot';

export default function NotFound() {
  return (
    <div className="section-shell flex min-h-[65vh] flex-col items-center justify-center py-16 text-center">
      <Mascot mood="point" size={200} message="WHERE DID IT GO?" />
      <p className="mt-6 font-display text-7xl font-bold text-flame">404</p>
      <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">This kernel wandered off</h1>
      <p className="mt-3 max-w-md text-chocolate/65">The page you are looking for does not exist or has moved.</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-primary">Back home</Link>
        <Link href="/menu" className="btn-outline">Explore the menu</Link>
      </div>
    </div>
  );
}
