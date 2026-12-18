# Mariners Ecoventures launch checks

The public site uses https://mecoventures.com and the CMS uses /panel. Keep the Mariners Supabase project isolated from the other deployment. Never commit .env.local or put a personal access token in a deployment.

## Staff panel

Connect panel.mecoventures.com to the same Vercel project as mecoventures.com. Use NEXT_PUBLIC_PANEL_HOST=panel.mecoventures.com and NEXT_PUBLIC_PANEL_URL=https://panel.mecoventures.com for production. Keep NEXT_PUBLIC_SITE_URL=https://mecoventures.com for public links. The staff entry point is https://panel.mecoventures.com and local development uses http://127.0.0.1:3000/panel/login.

Set PORTAL_SIGNUP_ALLOWED_DOMAINS as a server-only secret in Production. Use comma-separated exact domains without @. Keep the same set in private.panel_domains (one lowercase domain per row) in Supabase. The domain migration creates an empty table on fresh installs, so provision it before signup. Missing settings block access. The signup trigger assigns admin to every new account. Keep confirmation enabled and restrict mailbox creation at each approved organization. Existing roles and account status are preserved on login.

Allow these redirects in Supabase Auth before sending verification and recovery emails.

- https://panel.mecoventures.com/auth/confirm
- https://panel.mecoventures.com/auth/confirm?next=/panel
- https://panel.mecoventures.com/auth/confirm?next=/panel/login/reset-password

Staff with admin or owner access can edit the homepage in Settings → Hero Sections → Homepage. Save the slide order, visibility, automatic playback and time per slide there. The default is seven seconds. Selecting a dot pauses the carousel. Selecting the active dot again resumes it. Reduced motion disables automatic playback.

## Resource use

- Anonymous catalogue GETs share a 30-minute Next data cache. Public settings use five minutes. Publishing from the CMS invalidates cache tags. Direct SQL edits may need a cache refresh. Session, RPC, subscriber and enquiry requests bypass catalogue caching.
- The media route serves WebP derivatives of named public Storage objects for a day. Existing local thumbnails and hero variants avoid Storage entirely. New uploads should use new object names. Cache misses still download originals and use hosting CPU. Files linked directly from outside the site bypass this cache.
- A local service test for the catalogue, accommodation list, experiences, settings, one itinerary and related tours read 311,490 response bytes in 25 requests. An in-memory replay made zero requests. This excludes browser assets and does not predict billed usage.
- Before deployment record project-level egress by product and log ingestion by service. After 24 hours and again after seven days compare bytes and requests per 1,000 page views. Check Storage paths, REST endpoints, repeated 4xx responses and crawler traffic. Check hosting cache hits and function use as well. Keep URLs with personal data and request headers out of reports.
- Keep the existing operator’s deployment separate. Its usage cannot establish how the Mariners build performs.

## Resend and staff verification

Verify mecoventures.com in Resend and confirm that info@mecoventures.com has a working inbox. Use separate sending keys for the website and Supabase Auth so each can be rotated independently.

- In Vercel Production use the SMTP settings from env.example.txt. Set SMTP_PASSWORD to the website Resend key. The SMTP username is resend. Keep the sender addresses on the verified domain and set ENQUIRY_NOTIFICATION_EMAIL and ENQUIRY_REPLY_TO to info@mecoventures.com.
- In Supabase Auth configure custom SMTP with smtp.resend.com, port 587, username resend and the Auth sending key as password. Use Mariners Ecoventures as the sender name with no-reply@mecoventures.com. Apply the subjects from supabase/config.toml and corresponding HTML from supabase/templates in the hosted dashboard. Match the panel’s eight-digit OTP length and the template’s 60-minute expiry. Test verification and password recovery with a staff account.
- Enable ENABLE_ENQUIRY_NOTIFICATIONS for a controlled enquiry test. Check the staff inbox and panel for the same reference. Enable ENABLE_GUEST_ENQUIRY_CONFIRMATION to test guest receipts. Changes in Vercel require a new deployment through the checked workflow.

Keep SUPABASE_SECRET_KEY configured server-side. The direct insert returns the generated reference for both emails. The anonymous fallback returns only the row ID. The database assigns ME-YYYY-001 and starts a new sequence each January in Nairobi time. Numbers grow to four digits after 999. Verification codes remain Supabase-generated.

## Launch checklist

1. Confirm the email, phone, registered details, policies, payment terms, response time and image rights. Review the unpublished lodge and inherited drafts. Public prices are off. Verify pricing with a signed-in CMS editor on a preview.
2. Review inherited staff access and historical customer records before granting staff accounts. Verify Supabase Auth site URL, redirect allowlist and recovery emails. Keep notifications disabled until a test enquiry reaches a verified Mariners recipient.
3. Run bun test --isolate scripts, bun run tsc --noEmit and bun run build. Start the production build and check /, /tours, a tour, the panel, robots.txt and sitemap.xml. Legacy /en/tours?x=5 should redirect once to /tours?x=5. Add new public top-level sections to the internal rewrite list in next.config.ts.
4. Verify the deployment project, environment and DNS before switching traffic. Keep the prior build and database backups available for rollback. Never point Mariners at the other operator’s keys.
