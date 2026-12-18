'use client';

import { publicLabel } from '@/lib/i18n/public-label';
import Link from 'next/link';
import { useEffect, useState } from 'react';

import { CONSENT_KEY } from '@/lib/public/cookie-consent';

declare global {
  interface Window {
    clarity?: (
      command: 'consentv2',
      options: { ad_Storage: 'denied'; analytics_Storage: 'granted' | 'denied' }
    ) => void;
  }
}

type CookieConsentProps = {
  locale: string;
};

/**
 * Cookie consent banner pinned to the bottom of every public page. Ported from
 * the legacy site and restyled with the current brand tokens. Stores the user's
 * choice in localStorage so the banner only appears until a decision is made.
 */
export function CookieConsent({ locale }: CookieConsentProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setVisible(!window.localStorage.getItem(CONSENT_KEY));
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  function saveConsent(value: 'accepted' | 'declined') {
    window.clarity?.('consentv2', {
      ad_Storage: 'denied',
      analytics_Storage: value === 'accepted' ? 'granted' : 'denied'
    });
    window.localStorage.setItem(CONSENT_KEY, value);
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <aside
      aria-label={publicLabel(locale, 'Cookie consent')}
      aria-live='polite'
      className='fixed left-1/2 bottom-4 z-[120] flex w-max max-w-[calc(100%-28px)] -translate-x-1/2 flex-wrap items-center justify-center gap-x-5 gap-y-2 rounded-2xl border border-[var(--brand-line)] bg-white px-5 py-3 text-sm text-[var(--brand-ink)] shadow-xl'
    >
      <p className='text-center'>
        We use essential cookies and optional analytics.{' '}
        <Link prefetch={false} className='underline underline-offset-2' href='/cookie-policy'>
          {publicLabel(locale, 'Cookie Policy')}
        </Link>
      </p>
      <div className='flex gap-2'>
        <button
          className='inline-flex min-h-[38px] items-center justify-center rounded-full border border-[var(--brand-primary)] bg-white px-3.5 text-[13px] font-extrabold text-[var(--brand-primary)] transition-colors hover:bg-[var(--brand-primary)]/5 max-[720px]:flex-1 max-[720px]:basis-[120px]'
          onClick={() => saveConsent('declined')}
          type='button'
        >
          {publicLabel(locale, 'Decline')}
        </button>
        <button
          className='inline-flex min-h-[38px] items-center justify-center rounded-full border border-[var(--brand-primary)] bg-[var(--brand-primary)] px-3.5 text-[13px] font-extrabold text-white transition-colors hover:bg-[var(--brand-primary-dark)] max-[720px]:flex-1 max-[720px]:basis-[120px]'
          onClick={() => saveConsent('accepted')}
          type='button'
        >
          {publicLabel(locale, 'Accept')}
        </button>
      </div>
    </aside>
  );
}
