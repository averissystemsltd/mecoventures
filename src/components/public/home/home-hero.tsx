'use client';

import { publicLabel } from '@/lib/i18n/public-label';
import Image from 'next/image';
import { getHomeHeroImage } from '@/lib/public/home-hero-images';
import { useEffect, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { JourneyFrames } from './journey-frames';

import { Icons } from '@/components/icons';
import { HOME_PAGE_COPY } from '@/config/brand';
import { localePath } from '@/lib/public/locale-path';
import { useSitePhotos } from '@/components/public/site-photos-provider';
import {
  activeHeroSlides,
  initialHomeSlides,
  HOME_COVER,
  slideSeconds
} from '@/lib/public/hero-slides';
import { youtubeVideoId } from '@/lib/public/page-heroes';
import type { HeroSlide, PageHero } from '@/lib/public/types';

const motionQuery = '(prefers-reduced-motion: reduce)';

function watchMotionPreference(refresh: () => void) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener('change', refresh);
  return () => media.removeEventListener('change', refresh);
}

const HERO_FALLBACK_ALTS = [
  'Kenya safari plains on a Mariners Ecoventures game drive',
  'Wildlife viewing from a Mariners Ecoventures safari vehicle',
  'Mariners Ecoventures safari vehicle at a park gate',
  'Mariners Ecoventures 4x4 fleet ready for a game drive'
] as const;

const STALE_HOME_HEADINGS = new Set([
  'Kenya safaris designed around your budget, style and dates',
  'Welcome to Mariners Ecoventures',
  'Unforgettable Kenyan Safaris, Crafted Around You',
  'Private Mariners Ecoventures',
  'Kenya safaris designed around your dates'
]);

const STALE_HOME_SUBHEADING = 'twenty-five years';

function resolveHomeHeading(hero?: PageHero | null): string {
  const heading = hero?.heading?.trim();
  if (!heading || STALE_HOME_HEADINGS.has(heading)) return HOME_PAGE_COPY.title;
  return heading;
}

function resolveHomeSubheading(hero?: PageHero | null): string {
  const subheading = hero?.subheading?.trim();
  if (!subheading || subheading.toLowerCase().includes(STALE_HOME_SUBHEADING)) {
    return HOME_PAGE_COPY.description;
  }
  if (
    subheading.startsWith('Request a free quote from Mariners Ecoventures.') ||
    subheading ===
      'Nairobi planners, private 4x4s, and itineraries built around your dates in Kenya.' ||
    subheading ===
      'Mariners Ecoventures is a Nairobi team planning private Kenya safari adventures. Request a quote and we send a tailor-made itinerary with the price and what is included, usually within 24 hours.'
  ) {
    return HOME_PAGE_COPY.description;
  }
  return subheading;
}

function SlidePhoto({ alt, first, url }: { alt: string; first: boolean; url: string }) {
  if (url === HOME_COVER) {
    return (
      <picture>
        <source media='(max-width: 640px)' srcSet='/assets/journeys/dusk-small.webp' />
        <Image fill unoptimized fetchPriority='high' src={url} alt={alt} />
      </picture>
    );
  }
  const variants = getHomeHeroImage(url);
  if (!variants) {
    return (
      <Image
        alt={alt}
        className='object-cover'
        fill
        fetchPriority={first ? 'high' : undefined}
        loading='eager'
        sizes='100vw'
        src={url}
      />
    );
  }
  return (
    <picture>
      <source media='(max-width: 640px)' srcSet={variants.mobile.src} />
      {/* Each imported image has a content-hashed URL and is already sized and encoded. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        alt={alt}
        className='absolute inset-0 h-full w-full object-cover'
        fetchPriority={first ? 'high' : undefined}
        height={variants.desktop.height}
        width={variants.desktop.width}
        src={variants.desktop.src}
      />
    </picture>
  );
}

export function HomeHero({
  locale,
  hero,
  slides
}: {
  locale: string;
  hero?: PageHero | null;
  slides?: HeroSlide[];
}) {
  const contactHref = localePath(locale, '/contact');
  const reduced = useSyncExternalStore(
    watchMotionPreference,
    () => window.matchMedia(motionQuery).matches,
    () => true
  );

  const photos = useSitePhotos();
  const fallbackSlides: HeroSlide[] = [
    photos['home-hero-1'],
    photos['home-hero-2'],
    photos['home-hero-3'],
    photos['home-hero-4']
  ].map((mediaUrl, index) => ({
    mediaType: 'image' as const,
    mediaUrl,
    alt: HERO_FALLBACK_ALTS[index] ?? 'Mariners Ecoventures',
    heading: null,
    subheading: null,
    posterUrl: null,
    isActive: true,
    sortOrder: index
  }));
  const configured = hero?.slides.length
    ? hero.slides
    : initialHomeSlides(slides?.length ? slides : fallbackSlides);
  const gallery = hero?.type === 'image' ? configured.slice(0, 1) : activeHeroSlides(configured);
  const heroSlides = gallery.length ? gallery : fallbackSlides.slice(0, 1);
  const videoId = hero?.type === 'youtube' ? youtubeVideoId(hero.youtubeUrl) : null;

  const heading = publicLabel(locale, resolveHomeHeading(hero));
  const subheading = publicLabel(locale, resolveHomeSubheading(hero));
  const primaryCtaLabel = hero?.ctaLabel ?? 'Plan My Safari';
  const primaryCtaHref = hero?.ctaHref ? localePath(locale, hero.ctaHref) : contactHref;

  const [position, setPosition] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = heroSlides.length;
  const index = position % count;
  const delay = slideSeconds(hero?.intervalSeconds);
  const automatic = count > 1 && !videoId && !reduced && hero?.autoplay !== false;
  useEffect(() => {
    if (!automatic || paused) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setPosition((current) => (current + 1) % count);
    }, delay * 1000);
    return () => window.clearInterval(timer);
  }, [automatic, paused, count, delay]);

  return (
    <section className='me-hero' aria-label='Kenya safari gallery'>
      {videoId ? (
        <>
          {gallery[0]?.mediaUrl ? (
            <Image
              alt={gallery[0].alt ?? 'Mariners Ecoventures'}
              className='object-cover'
              fill
              fetchPriority='high'
              priority
              sizes='100vw'
              src={gallery[0].mediaUrl}
            />
          ) : null}
          <iframe
            sandbox='allow-scripts'
            allow='autoplay; encrypted-media'
            aria-hidden
            className='pointer-events-none absolute left-1/2 top-1/2 h-[56.25vw] min-h-full w-[177.78vh] min-w-full -translate-x-1/2 -translate-y-1/2'
            loading='lazy'
            src={`https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&controls=0&loop=1&playlist=${videoId}&playsinline=1&rel=0&modestbranding=1&showinfo=0`}
            title={publicLabel(locale, 'Background video')}
          />
        </>
      ) : (
        <JourneyFrames selected={index}>
          {(frame) => {
            const slide = heroSlides[frame] ?? heroSlides[0];
            return slide.mediaType === 'video' ? (
              <video
                aria-label='Kenya safari highlights'
                autoPlay={!reduced}
                loop
                muted
                playsInline
                poster={slide.posterUrl ?? undefined}
              >
                <source src={slide.mediaUrl} />
              </video>
            ) : (
              <SlidePhoto
                alt={slide.alt ?? 'Kenya safari'}
                first={frame === 0}
                url={slide.mediaUrl}
              />
            );
          }}
        </JourneyFrames>
      )}
      <div className='me-sky'>
        <h1>
          {heading === HOME_PAGE_COPY.title ? (
            <>
              From savannah to{' '}
              <span>
                sea.
                <svg viewBox='0 0 180 21' fill='none' aria-hidden='true'>
                  <path d='M2 15 Q37 2 85 9 T178 4 Q147 24 82 15 T2 18Z' fill='currentColor' />
                </svg>
              </span>
            </>
          ) : (
            heading
          )}
        </h1>
        <p>{subheading}</p>
      </div>
      <div className='me-hero-actions'>
        <Link prefetch={false} href={primaryCtaHref} className='me-action'>
          <Icons.calendar aria-hidden />
          {primaryCtaLabel}
        </Link>
        <Link prefetch={false} href={localePath(locale, '/tours')} className='me-text-link'>
          Explore Safaris
          <Icons.compass aria-hidden />
        </Link>
      </div>
      {!videoId && count > 1 && (
        <div className='me-dots' role='group' aria-label='Choose a homepage photograph'>
          {heroSlides.map((slide, i) => (
            <button
              key={i}
              type='button'
              aria-current={index === i ? 'true' : undefined}
              aria-label={
                index === i && automatic
                  ? paused
                    ? 'Resume slideshow'
                    : 'Pause slideshow'
                  : 'Show slide ' + (i + 1) + (slide.alt ? ': ' + slide.alt : '')
              }
              onClick={() => {
                setPaused(index === i ? !paused : true);
                setPosition(i);
              }}
            />
          ))}
        </div>
      )}
      <svg aria-hidden='true' className='me-wave' viewBox='0 0 1440 58' preserveAspectRatio='none'>
        <path d='M0 17 Q260 73 688 29 T1440 30 V60 H0Z' fill='currentColor' />
      </svg>
    </section>
  );
}
