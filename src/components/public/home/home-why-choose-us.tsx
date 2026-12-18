'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Icons } from '@/components/icons';
import { BRAND_WHATSAPP } from '@/config/brand';
import { localePath } from '@/lib/public/locale-path';
import { whatsAppHref } from '@/lib/public/whatsapp';

export function HomeWhyChooseUs({ locale }: { locale: string }) {
  const region = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: region, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [38, -38]);
  const message =
    'Hello Mariners Ecoventures! I’d like to camp on Robinson Island near Malindi. Could you share available dates, what to bring and prices?';
  return (
    <section id='robinson-island' className='me-coast' ref={region}>
      <div className='brand-container me-coast-grid'>
        <div className='me-postcards'>
          <Image
            src='/assets/journeys/canvas-camp.webp'
            alt='Large white canvas bell tent with its entrance open under leafy trees'
            width={970}
            height={970}
            sizes='(max-width:760px) 70vw, 36vw'
          />
          <motion.figure style={{ y }}>
            <Image
              src='/assets/journeys/fire.webp'
              alt='A campfire at dusk'
              width={300}
              height={300}
            />
            <figcaption>After sunset</figcaption>
          </motion.figure>
          <svg className='me-stamp' viewBox='0 0 120 120' aria-hidden='true'>
            <defs>
              <path id='me-seal' d='M60 60m-45 0a45 45 0 1 1 90 0a45 45 0 1 1 -90 0' />
            </defs>
            <circle cx='60' cy='60' r='58' fill='var(--brand-lime)' />
            <circle cx='60' cy='60' r='39' fill='none' stroke='currentColor' />
            <text>
              <textPath href='#me-seal' textLength='281'>
                MARINERS ECOVENTURES • KENYA COAST •{' '}
              </textPath>
            </text>
            <g fill='none' stroke='currentColor' strokeWidth='2.4' strokeLinecap='round'>
              <path d='M35 67h50L57 38m6 0L35 67m25-20 8 20H52zM39 75q7-4 14 0t14 0t14 0' />
            </g>
          </svg>
        </div>
        <div className='me-coast-story'>
          <div className='me-kicker'>
            <Icons.mapPin />
            Malindi · Kenya coast
          </div>
          <h2>Camp on Robinson Island</h2>
          <p>
            Trade the sound of a safari engine for the crackle of a campfire. Pitch your tent in the
            shade, walk the sand at low tide and wake up to the Indian Ocean.
          </p>
          <p>
            Tell our local team how many people are coming and when. We’ll help you plan the
            crossing, camping gear and meals.
          </p>
          <a
            className='me-action'
            href={whatsAppHref(BRAND_WHATSAPP.phone, message)}
            target='_blank'
            rel='noopener noreferrer'
          >
            <Icons.whatsapp />
            Ask about camping
          </a>
          <Link prefetch={false} className='me-text-link' href={localePath(locale, '/about')}>
            Meet Mariners <Icons.arrowRight />
          </Link>
        </div>
      </div>
    </section>
  );
}
