import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database.types';

const publicTables = new Set([
  'accommodation_translations',
  'blog_post_categories',
  'blog_posts',
  'blog_translations',
  'destination_translations',
  'destinations',
  'experience_menu_items',
  'experience_translations',
  'experiences',
  'fleet_gallery_items',
  'fleet_vehicle_translations',
  'fleet_vehicles',
  'media_assets',
  'national_park_translations',
  'national_parks',
  'package_translations',
  'reviews',
  'site_settings',
  'team_members',
  'tour_accommodations',
  'tour_destinations',
  'tour_experiences',
  'tour_national_parks',
  'tour_pricing_cells',
  'tour_pricing_seasons',
  'tour_pricing_tiers',
  'tour_translations',
  'tours'
]);

// Only used for cookie-free, published catalogue reads. Keep account, RPC,
// staff and enquiry traffic on their own clients.
export async function catalogueFetch(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> {
  const url = new URL(input instanceof Request ? input.url : input);
  const method = init?.method ?? (input instanceof Request ? input.method : 'GET');
  const headersIn = new Headers(
    init?.headers ?? (input instanceof Request ? input.headers : undefined)
  );
  const bearer = headersIn.get('authorization');
  if (
    headersIn.has('cookie') ||
    (bearer && bearer !== 'Bearer ' + process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) ||
    method !== 'GET' ||
    !url.pathname.startsWith('/rest/v1/') ||
    !publicTables.has(url.pathname.slice('/rest/v1/'.length)) ||
    url.origin !== process.env.NEXT_PUBLIC_SUPABASE_URL
  ) {
    return fetch(input, init);
  }
  const settings = url.pathname.endsWith('/site_settings');
  const response = await fetch(input, {
    ...init,
    cache: 'force-cache',
    next: {
      revalidate: settings ? 300 : 1800,
      tags: [settings ? 'site-settings' : 'public-catalogue']
    }
  });
  if (!response.ok || !response.headers.get('content-type')?.includes('json')) return response;
  const source = url.origin + '/storage/v1/object/public/media/';
  const body = await response.text();
  const headers = new Headers(response.headers);
  headers.delete('content-encoding');
  headers.delete('content-length');
  // Keep the object path intact so existing local thumbnail lookups still match.
  return new Response(
    body.replace(
      /https:\/\/[^/"\s]+\/storage\/v1\/object\/public\/media\/(?:migrated\/)?\d{4}\/\d{2}\/[a-f0-9-]{36}\.(?:jpe?g|png|webp|avif)\b/gi,
      (url) => (url.startsWith(source) ? '/media/' + url.slice(source.length) : url)
    ),
    { status: response.status, headers }
  );
}

export function createCatalogClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false }, global: { fetch: catalogueFetch } }
  );
}
