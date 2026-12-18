import Image from 'next/image';

import { BRAND_PORTAL_AUTH_IMAGE } from '@/config/brand';
import { cn } from '@/lib/utils';

interface PortalAuthShellProps {
  children: React.ReactNode;
  className?: string;
}

export function PortalAuthShell({ children, className }: PortalAuthShellProps) {
  return (
    <main className='bg-[#edf6f6] flex min-h-svh items-center justify-center px-4 py-8 font-sans sm:px-6 lg:px-8'>
      <div
        className={cn(
          'grid w-full max-w-[980px] overflow-hidden rounded-2xl bg-white shadow-[0_8px_40px_rgba(42,42,42,0.08)] md:min-h-[620px] md:grid-cols-2',
          className
        )}
      >
        <div className='relative hidden min-h-[620px] md:block'>
          <Image
            alt={BRAND_PORTAL_AUTH_IMAGE.alt}
            className='object-cover'
            fill
            priority
            sizes='(min-width: 768px) 490px, 0px'
            src={BRAND_PORTAL_AUTH_IMAGE.src}
          />
          <div className='absolute inset-0 bg-linear-to-t from-[#062e49]/85 via-transparent to-transparent' />
          <div className='absolute inset-x-0 bottom-0 p-8'>
            <p className='text-sm font-medium uppercase tracking-[0.14em] text-white/90'>
              Mariners Ecoventures
            </p>
            <p className='mt-1 max-w-xs text-3xl font-semibold leading-snug text-white'>
              Kenya safari experiences
            </p>
          </div>
        </div>
        <div className='flex flex-col justify-center px-6 py-10 sm:px-10 lg:px-14'>{children}</div>
      </div>
    </main>
  );
}
