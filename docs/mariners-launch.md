# Mariners Ecoventures launch checks

The public site uses https://mecoventures.com and the CMS uses /portal. Keep the Mariners Supabase project isolated from the other deployment. Never commit .env.local or put a personal access token in a deployment.

## Resource use

- Anonymous catalogue GETs share a 30-minute Next data cache. Public settings use five minutes. Publishing from the CMS invalidates cache tags. Direct SQL edits may need a cache refresh. Session, RPC, subscriber and enquiry requests bypass catalogue caching.
- The media route serves WebP derivatives of named public Storage objects for a day. Existing local thumbnails and hero variants avoid Storage entirely. New uploads should use new object names. Cache misses still download originals and use hosting CPU. Files linked directly from outside the site bypass this cache.
- A local service test for the catalogue, accommodation list, experiences, settings, one itinerary and related tours read 311,490 response bytes in 25 requests. An in-memory replay made zero requests. This excludes browser assets and does not predict billed usage.
- Before deployment record project-level egress by product and log ingestion by service. After 24 hours and again after seven days compare bytes and requests per 1,000 page views. Check Storage paths, REST endpoints, repeated 4xx responses and crawler traffic. Check hosting cache hits and function use as well. Keep URLs with personal data and request headers out of reports.
- Keep the existing operator’s deployment separate. Its usage cannot establish how the Mariners build performs.

## Launch checklist

1. Confirm the email, phone, registered details, policies, payment terms, response time and image rights. Review the unpublished lodge and inherited drafts. Public prices are off. Verify pricing with a signed-in CMS editor on a preview.
2. Review inherited staff access and historical customer records before granting staff accounts. Verify Supabase Auth site URL, redirect allowlist and recovery emails. Keep notifications disabled until a test enquiry reaches a verified Mariners recipient.
3. Run bun test --isolate scripts, bun run tsc --noEmit and bun run build. Start the production build and check /, /tours, a tour, the portal, robots.txt and sitemap.xml. Legacy /en/tours?x=5 should redirect once to /tours?x=5. Add new public top-level sections to the internal rewrite list in next.config.ts.
4. Verify the deployment project, environment and DNS before switching traffic. Keep the prior build and database backups available for rollback. Never point Mariners at the other operator’s keys.
