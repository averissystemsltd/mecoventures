import type { Metadata } from 'next';
import { cookies } from 'next/headers';

import { PortalShellClient } from '@/components/layout/portal-shell-client';
import { requirePortalSession } from '@/lib/auth/portal';

export const metadata: Metadata = {
  title: {
    default: 'Panel',
    template: '%s · Mariners Ecoventures'
  },
  description: 'Mariners Ecoventures content management panel',
  robots: {
    index: false,
    follow: false
  }
};

export default async function PortalShellLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const session = await requirePortalSession();
  const defaultOpen = cookieStore.get('sidebar_state')?.value !== 'false';

  return (
    <div className='bg-white text-[#111827] min-h-svh' data-theme='brand'>
      <PortalShellClient
        defaultOpen={defaultOpen}
        email={session.email}
        fullName={session.fullName}
        role={session.role}
      >
        {children}
      </PortalShellClient>
    </div>
  );
}
