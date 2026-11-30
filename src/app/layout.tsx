import type { Metadata, Viewport } from 'next';
import { Fredoka, Nunito } from 'next/font/google';
import './globals.css';
import { CartProvider } from '@/context/CartContext';
import { ToastProvider } from '@/context/ToastContext';
import { SettingsProvider } from '@/context/SettingsContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import WhatsAppButton from '@/components/WhatsAppButton';
import LoadingScreen from '@/components/LoadingScreen';
import AnnouncementBar from '@/components/AnnouncementBar';
import MobileBottomNav from '@/components/MobileBottomNav';

const display = Fredoka({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-display' });
const body = Nunito({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], variable: '--font-body' });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: {
    default: 'MAKAI WAKAI — One Corn. Endless Flavors. Unlimited Happiness.',
    template: '%s | MAKAI WAKAI',
  },
  description:
    'Enter the Makai Wakai Corn Universe. Explore five flavor personalities, build your own corn bowl, order online and track your food.',
  openGraph: {
    title: 'MAKAI WAKAI — The Corn Universe',
    description: 'OneCorn. Endless Flavors. Unlimited Happiness.',
    images: ['/brand/logo-circle.png'],
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = {
  themeColor: '#FFC900',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="bg-softwhite text-chocolate">
        <SettingsProvider>
          <ToastProvider>
            <CartProvider>
              <LoadingScreen />
              <AnnouncementBar />
              <Navbar />
              <main className="min-h-screen">{children}</main>
              <Footer />
              <CartDrawer />
              <WhatsAppButton />
              <MobileBottomNav />
            </CartProvider>
          </ToastProvider>
        </SettingsProvider>
      </body>
    </html>
  );
}
