import { unstable_cache } from 'next/cache';
import { createCatalogClient } from '@/lib/supabase/catalog';

// One cache entry feeds the layout and public pricing decisions.
export const readPublicSettings = unstable_cache(
  async () => {
    const { data } = await createCatalogClient()
      .from('site_settings')
      .select(
        'address_short,analytics,company_name,email,favicon_url,updated_at,logo_url,og_default_image_url,phone_office,phone_primary,phone_secondary,postal_address,social_links,tagline,show_public_prices,theme_color,whatsapp_message'
      )
      .eq('singleton_key', 'default')
      .maybeSingle();
    return data;
  },
  ['public-settings-row-v1'],
  { revalidate: 300, tags: ['site-settings'] }
);

export async function showPublicPrices(): Promise<boolean> {
  return (await readPublicSettings())?.show_public_prices === true;
}
