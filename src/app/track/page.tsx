import type { Metadata } from 'next';
import PageHero from '@/components/PageHero';
import TrackForm from '@/components/TrackForm';

export const metadata: Metadata = {
  title: 'Track Your Order',
  description: 'Check the real status of your Makai Wakai order with your order number and phone number.',
};

export default async function TrackPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const { order } = await searchParams;
  return (
    <>
      <PageHero
        eyebrow="Order tracking"
        title="WHERE'S MY MAKAI?"
        description="Track the progress recorded by the business — no guesswork, no simulated locations."
        crumbs={[{ label: 'Track Order' }]}
      />
      <TrackForm initialOrder={order || ''} />
    </>
  );
}
