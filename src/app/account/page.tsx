import type { Metadata } from 'next';
import AccountDashboard from '@/components/account/AccountDashboard';

export const metadata: Metadata = {
  title: 'My Account',
  description: 'Manage your Makai Wakai profile, addresses, orders, favorites and reviews.',
};

export default function AccountPage() {
  return <AccountDashboard />;
}
