import SiteDocument from '@/components/layout/site-document';
export { generateViewport } from '@/components/layout/site-document';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';

export const metadata: Metadata = {
  title: 'Mariners Ecoventures',
  description: 'Mariners Ecoventures administration',
  robots: {
    index: false,
    follow: false
  }
};

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get('sidebar_state')?.value === 'true';

  return (
    <SiteDocument>
      <DashboardShell defaultOpen={defaultOpen}>{children}</DashboardShell>
    </SiteDocument>
  );
}
