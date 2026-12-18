'use client';

import { useSyncExternalStore } from 'react';

// Match the UTC calendar used by the database enquiry counter, even on cached pages.
function currentYear(): number {
  return new Date().getUTCFullYear();
}

function subscribe(refresh: () => void) {
  const timer = window.setInterval(refresh, 60_000);
  document.addEventListener('visibilitychange', refresh);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener('visibilitychange', refresh);
  };
}

export function CopyrightYear({ initialYear }: { initialYear: number }): number {
  return useSyncExternalStore(subscribe, currentYear, () => initialYear);
}
