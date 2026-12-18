'use client';

import { publicLabel } from '@/lib/i18n/public-label';
import Image from 'next/image';
import { getHomeHeroImage } from '@/lib/public/home-hero-images';
import { useEffect, useState } from 'react';

import { Icons } from '@/components/icons';
import { BrandButton } from '@/components/public/ui/brand-button';
import { BrandButtonGroup } from '@/components/public/ui/brand-button-group';
import { HOME_PAGE_COPY } from '@/config/brand';
import { localePath } from '@/lib/public/locale-path';
import { useSitePhotos } from '@/components/public/site-photos-provider';
import { youtubeVideoId } from '@/lib/public/page-heroes';
import type { HeroSlide, PageHero } from '@/lib/public/types';

const HERO_FALLBACK_ALTS = [
  'Kenya safari plains on a Mariners Ecoventures game drive',
  'Wildlife viewing from a Mariners Ecoventures safari vehicle',
  'Mariners Ecoventures safari vehicle at a park gate',
  'Mariners Ecoventures 4x4 fleet ready for a game drive'
] as const;

const HERO_SLIDE_INTERVAL = 6500;

const STALE_HOME_HEADINGS = new Set([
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
  const toursHref = localePath(locale, '/tours');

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
  const configuredSlides = hero?.slides ?? slides;
  const heroSlides =
    configuredSlides && configuredSlides.length > 0 ? configuredSlides : fallbackSlides;
  const videoId = hero?.type === 'youtube' ? youtubeVideoId(hero.youtubeUrl) : null;

  const heading = publicLabel(locale, resolveHomeHeading(hero));
  const subheading = publicLabel(locale, resolveHomeSubheading(hero));
  const primaryCtaLabel = hero?.ctaLabel ?? 'Plan My Safari';
  const primaryCtaHref = hero?.ctaHref ? localePath(locale, hero.ctaHref) : contactHref;

  const [slideStep, setSlideStep] = useState(0);
  const [preloadNext, setPreloadNext] = useState(false);
  const activeSlide = slideStep % Math.max(heroSlides.length, 1);

  useEffect(() => {
    if (videoId) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || heroSlides.length <= 1) return;

    const preloadTimer = window.setTimeout(() => setPreloadNext(true), HERO_SLIDE_INTERVAL / 2);
    const interval = window.setInterval(() => {
      setSlideStep((step) => step + 1);
    }, HERO_SLIDE_INTERVAL);

    return () => {
      window.clearTimeout(preloadTimer);
      window.clearInterval(interval);
    };
  }, [heroSlides.length, videoId]);

  return (
    <section className='relative min-h-[min(82svh,880px)] overflow-hidden bg-[var(--brand-primary-dark)] text-white'>
      {videoId ? (
        <>
          {heroSlides[0]?.mediaUrl ? (
            <Image
              alt={heroSlides[0].alt ?? 'Mariners Ecoventures'}
              className='object-cover'
              fill
              fetchPriority='high'
              priority
              sizes='100vw'
              src={heroSlides[0].mediaUrl}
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
        heroSlides.slice(0, slideStep + (preloadNext ? 2 : 1)).map((slide, index) => (
          <div
            aria-hidden={index !== activeSlide}
            className='absolute inset-0 transition-opacity duration-1000'
            key={`${slide.mediaUrl}-${index}`}
            style={{ opacity: index === activeSlide ? 1 : 0 }}
          >
            {slide.mediaType === 'video' ? (
              <video aria-label='Kenya safari highlights'
                autoPlay
                className='h-full w-full object-cover'
                loop
                muted
                playsInline
                poster={slide.posterUrl ?? undefined}
              >
                <source src={slide.mediaUrl} />
              </video>
            ) : (
              <SlidePhoto
                alt={publicLabel(locale, slide.alt ?? 'Mariners Ecoventures')}
                first={index === 0}
                url={slide.mediaUrl}
              />
            )}
          </div>
        ))
      )}
      <div
        aria-hidden
        className='absolute inset-0 bg-gradient-to-t from-[#041e33]/75 via-[#041e33]/15 to-transparent'
      />
      <div
        aria-hidden
        className='absolute inset-0 bg-gradient-to-r from-[#031f36]/85 via-[#062e49]/45 to-transparent'
      />

      <div className='relative z-10 flex min-h-[min(82svh,880px)] flex-col justify-between'>
        <div className='flex flex-1 items-center'>
          <div className='brand-container py-20'>
            <h1 className='max-w-[19ch] text-balance text-[clamp(2.5rem,5.3vw,4.6rem)] leading-[1.05] tracking-[-0.03em] text-white'>
              {heading}
            </h1>
            <p className='mt-6 max-w-2xl text-lg leading-8 text-white/90'>{subheading}</p>
            <BrandButtonGroup className='mt-8'>
              <BrandButton
                className='border-[var(--brand-lime)] bg-[var(--brand-lime)] text-[#062e49] hover:text-white [--brand-fill:var(--brand-primary)]'
                href={primaryCtaHref}
                variant='accent'
              >
                <Icons.compass className='h-4 w-4 shrink-0' />
                {publicLabel(locale, primaryCtaLabel)}
              </BrandButton>
              <BrandButton href={toursHref} variant='gold-outline'>
                {publicLabel(locale, 'View Safari Tours')}
                <Icons.arrowRight className='h-4 w-4 shrink-0' />
              </BrandButton>
            </BrandButtonGroup>
          </div>
        </div>
      </div>
    </section>
  );
}
