import { publicLabel } from '@/lib/i18n/public-label';
import { TourCard } from '@/components/public/cards/content-cards';
import { EmptyState } from '@/components/public/page-shell';
import Link from 'next/link';
import { Icons } from '@/components/icons';
import { localePath } from '@/lib/public/locale-path';
import type { PublicTour } from '@/lib/public/types';

export function HomeFeaturedTours({ locale, tours }: { locale: string; tours: PublicTour[] }) {
  return (
    <section className='me-trips brand-section bg-[var(--brand-warm-gray)]'>
      <div className='brand-container'>
        <div className='me-list-head'>
          <div>
            <div className='me-kicker'>Featured itineraries</div>
            <h2>On safari with Mariners</h2>
          </div>
          <Link prefetch={false} href={localePath(locale, '/tours')} className='me-text-link'>
            Browse all tours <Icons.arrowRight />
          </Link>
        </div>
        {tours.length ? (
          <div className='mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3'>
            {tours.map((tour) => (
              <TourCard
                item={{
                  days: tour.days,
                  excerpt: tour.excerpt,
                  href: tour.href,
                  imageAlt: tour.imageAlt,
                  imageUrl: tour.imageUrl,
                  nights: tour.nights,
                  priceFrom: tour.priceFrom,
                  title: tour.title
                }}
                key={tour.id}
              />
            ))}
          </div>
        ) : (
          <div className='mt-12'>
            <EmptyState
              actionHref={localePath(locale, '/contact')}
              actionLabel='Plan a Custom Safari'
              message='Published tours will appear here once they are added through the Mariners Ecoventures CMS.'
              title={publicLabel(locale, 'No tours published yet')}
            />
          </div>
        )}
      </div>
    </section>
  );
}
