# Mariners Ecoventures

Kenya safari catalogue and staff panel for [mecoventures.com](https://mecoventures.com). Built with Next.js, TypeScript, Bun and Supabase. The wordmark is supplied by Mariners. Outfit and DM Sans are served locally through Fontsource.

## Local development

Use Node 22 and Bun 1.3.14. Run **bun install --frozen-lockfile**, copy **env.example.txt** to **.env.local**, and supply the project URL, publishable key and server-only secret key. Keep all credentials outside version control. Run **bun run dev**. Visit / for the public site and /panel/login for staff access.

## Checks

Run **bun run lint:strict**, **bun test --isolate scripts**, **bun run next typegen**, **bun run tsc --noEmit** and **bun run build**. To verify a local production build, run **bun run start -H 127.0.0.1 -p 3186** and then **node scripts/check-routes.mjs**.

GitHub Actions runs checks for pull requests to main and pushes to main. It uses an isolated, empty catalogue on the runner. This tests routing and build behavior without access to customer data. Verify real content and signed-in workflows separately.

## Automatic production releases

Connect the existing Mariners Vercel project to averissystemsltd/mecoventures, set main as its production branch, and expose Vercel system environment variables. Configure production settings including PORTAL_SIGNUP_ALLOWED_DOMAINS. Keep credentials out of Git. No Vercel token is required in GitHub Actions.

Vercel builds Git pushes in parallel with GitHub Actions. Before a production build can finish, scripts/verify-production-ci.mjs requires a successful ci.yml push run for the same main commit. Preview builds skip this production check. The lookup uses GitHub's public API and requires a public repository. Failed checks, missing Git metadata or a prolonged API outage block release. After fixing transient errors, rerun the original push checks and redeploy that revision. Keep the Vercel build command in vercel.json in place.

Check /robots.txt, /sitemap.xml, /panel/login and a tour on the production domains. Neither build applies migrations or modifies hosted Auth templates.

## Before launch

Review [launch checks](docs/mariners-launch.md), especially staff roles, permitted signups, media rights and notification recipients. Historical SQL migrations document an inherited schema. Review admin provisioning before using them on a new database. Never replay migrations blindly on an existing project.
