import { CopyrightYear } from './copyright-year';
import { publicLabel } from '@/lib/i18n/public-label';
import Image from 'next/image';
import Link from 'next/link';

import { Icons } from '@/components/icons';
import { FooterNewsletter } from '@/components/public/footer-newsletter';
import { PublicSocialLinks } from '@/components/public/public-social-links';
import { BRAND_FOOTER_DESCRIPTION, BRAND_LOGO_PATH, BRAND_WHATSAPP } from '@/config/brand';
import { localePath } from '@/lib/public/locale-path';
import { phoneHref, publicCallPhones } from '@/lib/public/phones';
import type { PublicFooterColumn, PublicSiteSettings } from '@/lib/public/types';
import { whatsAppHref } from '@/lib/public/whatsapp';

type SiteFooterProps = {
  footerColumns: PublicFooterColumn[];
  locale: string;
  siteSettings: PublicSiteSettings;
};

function FooterLinkColumn({ column, locale }: { column: PublicFooterColumn; locale: string }) {
  return (
    <nav aria-label={publicLabel(locale, column.title)}>
      <h3>{publicLabel(locale, column.title)}</h3>
      {column.links.map((link) => (
        <Link prefetch={false} href={link.href} key={`${column.title}-${link.href}`}>
          {publicLabel(locale, link.label)}
        </Link>
      ))}
    </nav>
  );
}

export function SiteFooter({ footerColumns, locale, siteSettings }: SiteFooterProps) {
  const homeHref = localePath(locale);
  const logoSrc = siteSettings.logoUrl || BRAND_LOGO_PATH;
  const quickLinks = footerColumns.find((column) => column.title === 'Quick Links');
  const safariLinks = footerColumns.find((column) => column.title === 'Our Safaris');
  const policyColumn = footerColumns.find((column) => column.title === 'Help & Policies');
  const phones = publicCallPhones(siteSettings);
  const whatsappLink = whatsAppHref(
    BRAND_WHATSAPP.phone,
    siteSettings.whatsappMessage || BRAND_WHATSAPP.message
  );
  const description = siteSettings.description || BRAND_FOOTER_DESCRIPTION;

  return (
    <footer className='nr-footer'>
      <div className='nr-footer__grid'>
        <div className='nr-footer__brand'>
          <Link prefetch={false} className='nr-footer__logo' href={homeHref}>
            <Image
              alt={siteSettings.companyName}
              height={277}
              src={logoSrc}
              style={{ height: 45, width: 'auto' }}
              width={1323}
            />
          </Link>
          <p className='nr-footer__about'>{publicLabel(locale, description)}</p>
          <Link prefetch={false} className='nr-footer__quote' href={localePath(locale, '/contact')}>
            {publicLabel(locale, 'Request a custom quote')}
            <Icons.arrowRight />
          </Link>
          <PublicSocialLinks className='nr-footer__social' socialLinks={siteSettings.socialLinks} />
        </div>
        {quickLinks ? <FooterLinkColumn locale={locale} column={quickLinks} /> : null}
        {safariLinks ? <FooterLinkColumn locale={locale} column={safariLinks} /> : null}
        <div className='nr-footer__contact-col'>
          <h3>{publicLabel(locale, 'Contact Us')}</h3>
          <dl className='nr-footer__details'>
            <div className='nr-footer__detail'>
              <dt>{phones.length ? publicLabel(locale, 'Mobile & WhatsApp:') : 'WhatsApp'}</dt>
              <dd>
                <div className='nr-footer__actions'>
                  <span className='nr-footer__phones'>
                    {phones.map((number, index) => (
                      <span className='nr-footer__phones-item' key={number}>
                        {index > 0 ? (
                          <span aria-hidden className='nr-footer__phones-sep'>
                            /
                          </span>
                        ) : null}
                        <a
                          className='nr-footer__action nr-footer__action--call'
                          href={`tel:${phoneHref(number)}`}
                        >
                          {index === 0 ? <Icons.phone aria-hidden /> : null}
                          {number}
                        </a>
                      </span>
                    ))}
                  </span>
                  {phones.length > 0 && <span aria-hidden className='nr-footer__action-sep' />}
                  <a
                    className='nr-footer__action nr-footer__action--whatsapp'
                    href={whatsappLink}
                    rel='noopener noreferrer'
                    target='_blank'
                  >
                    <Icons.whatsapp aria-hidden />
                    {phones.length ? publicLabel(locale, 'WhatsApp chat') : BRAND_WHATSAPP.phone}
                  </a>
                </div>
              </dd>
            </div>
            <div className='nr-footer__detail'>
              <dt>{publicLabel(locale, 'Email:')}</dt>
              <dd>
                <a
                  className='nr-footer__action nr-footer__action--email'
                  href={`mailto:${siteSettings.email}`}
                >
                  {siteSettings.email}
                </a>
              </dd>
            </div>
          </dl>
          <FooterNewsletter compact locale={locale} />
        </div>
      </div>
      <div className='nr-footer__bottom'>
        <div className='nr-footer__bottom-inner'>
          <div className='nr-footer__copyright'>
            Copyright &copy; <CopyrightYear initialYear={new Date().getUTCFullYear()} />{' '}
            {siteSettings.companyName}.
          </div>
          {policyColumn ? (
            <nav aria-label={publicLabel(locale, 'Legal policies')} className='nr-footer__legal'>
              {policyColumn.links.map((link) => (
                <Link prefetch={false} href={link.href} key={link.href}>
                  {publicLabel(locale, link.label)}
                </Link>
              ))}
            </nav>
          ) : null}
        </div>
      </div>
    </footer>
  );
}
