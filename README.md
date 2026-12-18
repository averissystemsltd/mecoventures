# Mariners Ecoventures

Kenya safari catalogue and staff portal for [mecoventures.com](https://mecoventures.com). Built with Next.js, TypeScript, Bun and Supabase. The wordmark is supplied by Mariners. Outfit and DM Sans are served locally through Fontsource.

## Local development

Use Node 22 and Bun 1.3.14. Run **bun install --frozen-lockfile**, copy **env.example.txt** to **.env.local**, and supply the project URL, publishable key and server-only secret key. Keep all credentials outside version control. Run **bun run dev**. Visit / for the public site and /portal/login for staff access.

## Checks

Run **bun run lint:strict**, **bun test --isolate scripts**, **bun run next typegen**, **bun run tsc --noEmit** and **bun run build**. To verify a local production build, run **bun run start -H 127.0.0.1 -p 3186** and then **node scripts/check-routes.mjs**.

GitHub Actions runs checks for pull requests to main and pushes to main. It uses an isolated, empty catalogue on the runner. This tests routing and build behavior without access to customer data. Verify real content and signed-in workflows separately.

## Enable production when ready

1. Create a dedicated Mariners project on Vercel. Use the root directory and Node 22. Configure the production variables from **env.example.txt**. Keep the Supabase secret key server-side. Configure the apex domain and Supabase Auth callback URLs. Confirm the right project before enabling delivery.
2. In GitHub Settings → Secrets and variables → Actions, set **VERCEL_TOKEN**, **VERCEL_ORG_ID** and **VERCEL_PROJECT_ID** as secrets. Limit the token to the appropriate team. Restrict the production environment to main.
3. Set the repository Actions variable **VERCEL_DEPLOY_ENABLED** to **true**. Run the workflow manually on main or push a change. Until this variable is enabled the deployment job is skipped.
4. After the checks pass, the production job sends the same revision to Vercel for a fresh build with its production environment. Keep Git deployment disabled in **vercel.json** to avoid a parallel deployment bypassing checks. The workflow never runs database migrations or updates hosted Auth templates.
5. Check /robots.txt, /sitemap.xml, /portal/login, a tour, the quote flow and media responses on the deployed domain. To pause delivery set the variable to **false**. For rollback use the previous verified Vercel deployment.

## Before launch

Review [launch checks](docs/mariners-launch.md), especially staff roles, permitted signups, media rights and notification recipients. Historical SQL migrations document an inherited schema. Review admin provisioning before using them on a new database. Never replay migrations blindly on an existing project.
