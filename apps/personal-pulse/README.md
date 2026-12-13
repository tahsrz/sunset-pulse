# Personal Pulse build target

A separate, static-only Next.js app for genuinely personal, non-business use. Taz confirmed the Hobby deployment is unrelated to his real-estate work; business activity moves to a different system.

## Boundary

- Vercel project root, when approved: apps/personal-pulse
- Build output: static export in out/
- No API routes, auth, server actions, cron, tenant routing, remote data, production environment variables, or imports from apps/pulse
- No MLS/IDX access, listing/search feeds, client leads, Realtor workflows, business disclosures, private business data, or credentials
- Only `/` and `/play/chess` are approved route paths after local browser acceptance; this does not authorize deployment or domain changes
- Owner chose sunsetpulse.app for the personal site and www.sunsetpulse.app as its alias/redirect; attach only during an approved cutover after business links move
- Never attach *.sunsetpulse.app to this project; keep tenant/business subdomains out of the personal build
- Do not route this project through a shared-domain Microfrontends group, proxy, or rewrite for the commercial service
- The old mixed app source and the closed commercial extraction shell are preserved outside this deployment; the current Hobby target is only this personal static app
- Local browser acceptance passed for `/` and `/play/chess`; deployment remains blocked on production cutover review and separate project configuration

## Local commands

Run dependency installation from this directory, then use npm run preflight, npm run dev, npm run typecheck, or npm run build. Run npm run test:guards for isolation regression tests. The preflight scans first-party helpers/components and resolved imports, rejects code outside the package and all route handlers, and retains the no-business-provider, network, environment-file and cron boundary. After export, `verify:export` checks every output file: approved HTML/RSC routes, expected Next-generated assets, and explicitly reviewed static assets with matching hashes. Unapproved JSON, scripts, PDFs, source maps and other files fail. The build must remain static and must not receive commercial environment variables.

The Personal static build workflow installs this standalone package on Node 24, runs guard tests/typecheck/build/export verification, and audits production dependencies without Vercel credentials or deployment steps. The workflow and fresh-install audit must pass on the review commit before release; local passes do not replace those checks.
