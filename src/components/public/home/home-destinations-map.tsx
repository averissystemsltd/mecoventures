'use client';

import { publicLabel } from '@/lib/i18n/public-label';
import Image from 'next/image';
import Link from 'next/link';
import { JourneyFrames } from './journey-frames';

import type { BrandCountryId } from '@/features/experiences/public/country-map-copy';
import { ExperienceAfricaMap } from '@/components/public/experiences/experience-africa-map';
import { Icons } from '@/components/icons';
import { SectionHeader } from '@/components/public/ui/section-header';
import { useSitePhotos } from '@/components/public/site-photos-provider';
import { localePath } from '@/lib/public/locale-path';
import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const HOME_COUNTRY_TILES = [
  {
    href: '/safaris/kenya',
    imageAlt: 'Maasai Mara plains on a Kenya safari with Mariners Ecoventures',
    imageSlot: 'home-dest-kenya' as const,
    label: 'Wildlife safaris',
    cta: 'Browse safaris',
    body: 'Follow elephant herds across Amboseli or watch for big cats in the grasslands of the Maasai Mara.'
  },
  {
    href: '#robinson-island',
    imageAlt: 'A boat carrying guests through the mangroves',
    label: 'Coastal camping',
    cta: 'Discover Robinson Island',
    body: 'Head north from Malindi for a night under canvas on Robinson Island, between mangroves and the Indian Ocean.'
  },
  {
    href: '/tours?collection=kenya-mountain-climbing',
    imageAlt: 'Explore the highlands of Kenya',
    imageSlot: 'home-dest-mountain' as const,
    label: 'Mountain climbing',
    cta: 'Find a trek',
    body: 'Compare trekking routes on Mount Kenya and day hikes from Nairobi.'
  },
  {
    href: '/tours?collection=day-trips',
    imageAlt: 'Wildlife on a day trip in Kenya',
    imageSlot: 'home-dest-day-trips' as const,
    label: 'Day trips',
    cta: 'Explore day trips',
    body: 'Discover the Rift Valley lakes and nearby wildlife reserves in a day.'
  }
] as const;

type HomeDestinationsMapProps = {
  description?: string;
  excludedCountryIds?: readonly BrandCountryId[];
  eyebrow?: string;
  fitWestBufferIsos?: readonly string[];
  locale: string;
  showCountryTiles?: boolean;
  title?: string;
};

export function HomeDestinationsMap({
  description = 'Choose a longer safari, a mountain trek or a day trip from Nairobi.',
  excludedCountryIds,
  eyebrow = 'Where we take you',
  fitWestBufferIsos,
  locale,
  showCountryTiles = false,
  title = 'Explore Kenya at your own pace'
}: HomeDestinationsMapProps) {
  const photos = useSitePhotos();

  const [selected, select] = useState(0);
  const reduced = useReducedMotion();
  if (showCountryTiles) {
    return (
      <section className='me-explore' id='explore-kenya'>
        <div className='brand-container me-explore-grid'>
          <div>
            <div className='me-kicker'>Choose your adventure</div>
            <h2>{title}</h2>
            {HOME_COUNTRY_TILES.map((tile, index) => (
              <div className='me-option' key={tile.label}>
                <button
                  type='button'
                  onClick={() => select(index)}
                  aria-expanded={index === selected}
                  aria-controls={'journey-' + index}
                >
                  <small>0{index + 1}</small>
                  {tile.label}
                  <Icons.chevronDown aria-hidden />
                </button>
                <motion.div
                  id={'journey-' + index}
                  initial={false}
                  animate={{
                    height: index === selected ? 'auto' : 0,
                    opacity: index === selected ? 1 : 0
                  }}
                  transition={{ duration: reduced ? 0 : 0.34 }}
                  inert={index !== selected}
                >
                  <p>{tile.body}</p>
                  <Link
                    className='me-text-link'
                    prefetch={false}
                    href={tile.href.startsWith('#') ? tile.href : localePath(locale, tile.href)}
                  >
                    {tile.cta}
                    <Icons.arrowRight />
                  </Link>
                </motion.div>
              </div>
            ))}
          </div>
          <div className='me-window'>
            <JourneyFrames selected={selected}>
              {(frame) => {
                const current = HOME_COUNTRY_TILES[frame];
                return (
                  <Image
                    src={
                      'imageSlot' in current
                        ? photos[current.imageSlot]
                        : '/assets/journeys/boat.webp'
                    }
                    alt={current.imageAlt}
                    fill
                    sizes='(max-width: 760px) 94vw, 47vw'
                  />
                );
              }}
            </JourneyFrames>
            <div className='me-folio' aria-hidden='true'>
              0{selected + 1}
            </div>
          </div>
        </div>
      </section>
    );
  }
  return (
    <section className='bg-[var(--brand-warm-gray)]'>
      <div className='brand-container pt-[clamp(4.25rem,7.5vw,6.75rem)]'>
        <SectionHeader
          description={publicLabel(locale, description)}
          eyebrow={eyebrow ? publicLabel(locale, eyebrow) : undefined}
          title={publicLabel(locale, title)}
        />
      </div>
      <ExperienceAfricaMap
        excludedCountryIds={excludedCountryIds}
        fitWestBufferIsos={fitWestBufferIsos}
      />
    </section>
  );
}
