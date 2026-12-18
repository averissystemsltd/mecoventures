import { expect, mock, test } from 'bun:test';
import { publicPriceCopy } from '../src/lib/public/price-copy';

test('optional costs in tour prose follow the switch without changing durations', () => {
  const copy = 'The hike takes 3 hours. The ride is US$425 per person or KES 55,000.';
  expect(publicPriceCopy(copy, true)).toBe(copy);
  expect(publicPriceCopy(copy, false)).toContain('takes 3 hours');
  expect(publicPriceCopy(copy, false)).not.toMatch(/425|55,000/);
});

let setting;
const reads = [];
mock.module('next/cache', () => ({ unstable_cache: (fn) => fn }));
const { catalogueFetch } = await import('../src/lib/supabase/catalog');
mock.module('@/lib/supabase/catalog', () => ({
  catalogueFetch,
  createCatalogClient: () => ({
    from(table) {
      reads.push(table);
      const tables = {
        tour_translations: [
          { title: 'Safari', slug: 'safari', tour: { id: 'a', price_from: 1234, countries: ['kenya'] } }
        ],
        tours: [{ id: 'a' }],
        accommodation_translations: [
          { name: 'Lodge', slug: 'lodge', accommodation: { id: 'b', status: 'published', price_per_night: 345 } }
        ]
      };
      const data = table === 'site_settings' ? setting : tables[table] ?? [];
      const builder = new Proxy({ data }, {
        get(target, key) {
          if (key === 'then') return undefined;
          if (key === 'data') return target.data;
          return () => builder;
        }
      });
      return builder;
    }
  })
}));

const { getPublicTourCatalog } = await import('../src/lib/public/site-data');
const { listPublishedAccommodations } = await import('../src/features/accommodations/public/service');
const { getPackageLevelsForExperience } = await import('../src/features/experiences/public/service');

for (const value of [false, true, undefined]) {
  test(`public prices with setting ${value}`, async () => {
    setting = value === undefined ? null : { show_public_prices: value };
    reads.length = 0;
    const { tours, facets } = await getPublicTourCatalog('en');
    const lodges = await listPublishedAccommodations({ locale: 'en' });
    expect(tours[0].priceFrom).toBe(value ? 1234 : null);
    expect(tours[0].minPrice).toBe(value ? 1234 : null);
    expect(tours[0].maxPrice).toBe(value ? 1234 : null);
    expect(facets.showPrices).toBe(Boolean(value));
    expect(lodges[0].pricePerNight).toBe(value ? 345 : null);
    if (!value) {
      expect(await getPackageLevelsForExperience('a')).toEqual([]);
      expect(tours[0].pricingTiers).toEqual([]);
      expect(reads.some((table) => table.startsWith('tour_pricing_'))).toBe(false);
    }
  });
}
