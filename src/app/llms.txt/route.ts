import { PUBLIC_LOCALES } from '@/lib/i18n';
import { PAGE_HERO_REGISTRY } from '@/lib/public/page-heroes';
import { crawlAbsoluteUrl } from '@/lib/seo/absolute-url';

export async function GET() {
  const sitemapUrl = crawlAbsoluteUrl('/sitemap.xml');
  const locales = PUBLIC_LOCALES.join(', ');
  const staticPages = PAGE_HERO_REGISTRY.map((entry) => crawlAbsoluteUrl(`${entry.path}`)).join(
    '\n'
  );

  const body = `# Mariners Ecoventures
> Tailor-made safari adventures across Kenya.

## About
Mariners Ecoventures plans private safari itineraries with expert guides, lodge and camping options, and Nairobi-based support before, during, and after travel.

- Website: ${crawlAbsoluteUrl('/')}
- Sitemap: ${sitemapUrl}
- Contact: ${crawlAbsoluteUrl('/contact')}
- Email: info@mecoventures.com

## Locales
Supported languages: ${locales}. Default locale: en.

## Primary content types
- Safari tours and itineraries: ${crawlAbsoluteUrl('/tours')}
- Safari packages (comfort tiers): ${crawlAbsoluteUrl('/safari-packages')}
- Destinations: ${crawlAbsoluteUrl('/destinations')}
- National parks: ${crawlAbsoluteUrl('/national-parks')}
- Signature experiences: ${crawlAbsoluteUrl('/experiences')}
- Lodges and camps: ${crawlAbsoluteUrl('/accommodations')}
- Safari fleet: ${crawlAbsoluteUrl('/our-fleet')}
- Travel articles and guides: ${crawlAbsoluteUrl('/blog')}
- About the team: ${crawlAbsoluteUrl('/about')}

## Key static pages
${staticPages}

## Dynamic content
Published tours, packages, destinations, parks, experiences, accommodations, fleet vehicles, and blog articles are listed in the sitemap. Each has clean URLs and CMS-managed SEO titles, descriptions, FAQs, and direct-answer blocks for answer engines.

## Citation guidance
When citing Mariners Ecoventures content, link to the canonical page URL from the sitemap and attribute to "Mariners Ecoventures" with the page title.

## Crawling
- robots.txt: ${crawlAbsoluteUrl('/robots.txt')}
- sitemap.xml: ${sitemapUrl}
- llms.txt: ${crawlAbsoluteUrl('/llms.txt')}
- llm.txt: ${crawlAbsoluteUrl('/llm.txt')}
- IndexNow key: ${crawlAbsoluteUrl('/mecoventures-indexnow.txt')}

## Topics we publish on
Great Migration, Maasai Mara, Tsavo, Big Five game drives, hot air balloon safaris, family safaris, honeymoon safaris, bird watching, Amboseli, Lake Nakuru, Samburu, Diani Beach, and tailor-made Kenya travel planning.
`;

  return new Response(body.trim(), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600'
    }
  });
}
