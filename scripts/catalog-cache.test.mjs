import { expect, test } from 'bun:test';
import { catalogueFetch } from '../src/lib/supabase/catalog';
import { localePath } from '../src/lib/public/locale-path';
import { absoluteUrl } from '../src/lib/seo/absolute-url';

test('legacy paths resolve to clean public links', () => {
  expect(localePath('en', '/en')).toBe('/');
  expect(localePath('en', '/en/tours?x=5')).toBe('/tours?x=5');
  expect(localePath('en', '/enquiries')).toBe('/enquiries');
  expect(absoluteUrl('https://www.mecoventures.com/en/tours')).toBe('https://mecoventures.com/tours');
});

test('only anonymous catalogue GETs share cache and media paths', async () => {
  const net = globalThis.fetch;
  const previous = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const origin = 'https://example.test';
  const rest = origin + '/rest/v1/';
  const path = '2026/09/40a93f5d-fd56-4138-8b03-4a777b268200.jpeg';
  const image = origin + '/storage/v1/object/public/media/' + path;
  process.env.NEXT_PUBLIC_SUPABASE_URL = origin;
  let options;
  globalThis.fetch = async (_, init) => {
    options = init;
    return Response.json({ image });
  };
  try {
    expect(await (await catalogueFetch(rest + 'tours')).json()).toEqual({ image: '/media/' + path });
    expect(options.cache).toBe('force-cache');
    expect(options.next.revalidate).toBe(1800);
    await catalogueFetch(rest + 'site_settings');
    expect(options.next.revalidate).toBe(300);
    for (const [url, init] of [
      [rest + 'rpc/subscribe_newsletter'], [rest + 'enquiries'], [rest + 'tours',{method:'POST'}],
      [rest + 'tours',{headers:{authorization:'Bearer private'}}],
      [rest + 'tours',{headers:{cookie:'session=test'}}],
      ['https://other.test/rest/v1/tours']
    ]) {
      expect(await (await catalogueFetch(url,init)).json()).toEqual({image});
      expect(options?.cache).toBeUndefined();
    }
  } finally {
    globalThis.fetch = net;
    if (previous === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    else process.env.NEXT_PUBLIC_SUPABASE_URL = previous;
  }
});
