'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import { bootstrapPortalProfile } from '@/features/portal/api/bootstrap-profile';
import { createClient } from '@/lib/supabase/browser';

export function PortalAuthRecovery({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function recoverSession() {
      const supabase = createClient();
      const {
        data: { user }
      } = await supabase.auth.getUser();

      if (!user) {
        if (!cancelled) setReady(true);
        return;
      }

      try {
        await bootstrapPortalProfile();
        if (!cancelled) router.replace('/panel');
      } catch {
        await supabase.auth.signOut({ scope: 'local' });
        if (!cancelled) setReady(true);
      }
    }

    void recoverSession();

    return () => {
      cancelled = true;
    };
  }, [router]);

  if (!ready) {
    return (
      <div className='bg-white flex min-h-svh items-center justify-center text-sm text-[#6B7280]'>
        Loading…
      </div>
    );
  }

  return children;
}
