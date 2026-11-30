import type { Metadata } from 'next';
import PageHero from '@/components/PageHero';
import ContactForm from '@/components/ContactForm';

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Send a message to the Makai Wakai team or use the contact details configured by the business.',
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Say hello"
        title="LET'S TALK CORN!"
        description="Questions about an order, a flavor or a bulk request? Send a real message to the business inbox."
        crumbs={[{ label: 'Contact' }]}
      />
      <ContactForm />
    </>
  );
}
