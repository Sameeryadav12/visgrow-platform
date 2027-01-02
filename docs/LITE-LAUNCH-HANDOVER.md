# Visgrow — Version 2 (Lite Launch) Handover

Marketing and enquiry site only. Customer management, enrolment, invoicing and payments run in Zoho.
Version 1 (full platform) is preserved as git tag `v1-full-platform` and in `visgrow-v1-full-platform.zip`.

## What was removed (files deleted, not hidden)
14-Day Accelerator, short courses and catalogue, LMS, customer portal, sign-in, Stripe checkout/webhooks/receipts,
cron jobs, automated customer emails, automated enrolment. Old URLs redirect (see `next.config.ts`); old API routes return 404.
Payload collections for those features remain in the schema (hidden in admin) so no database tables are dropped.

## What the site does
- All forms POST to `/api/enquiry`: validation, honeypot, timing check, rate limit, duplicate suppression.
- One internal email per enquiry: To `admin@visgrow.com.au`, Cc `0w38vzq@parser.zohocrm.com`, Reply-To = enquirer.
  Labelled lines: First Name, Last Name, Email, Phone, Organisation, Service of Interest, Message, Source Form, Source Page, Marketing Consent, Submitted.
- No email is ever sent to the customer. Confirmation shows on screen only after the email send succeeds.
- Free masterclass: form -> same pipeline -> video unlocks. Scorecard: results on screen, no email.
- Zoho SalesIQ loaded once, globally, in `src/app/(frontend)/layout.tsx`.
- Policies: `src/content/legal/{privacy,terms,refund}.ts` (28 December 2026 versions).

## External services / environment variables
| Variable | Purpose |
|---|---|
| `DATABASE_URI` | Postgres (Neon) for Payload CMS |
| `PAYLOAD_SECRET` | Payload session secret |
| `NEXT_PUBLIC_SITE_URL` | e.g. https://www.visgrow.com.au |
| `NEXT_PUBLIC_SITE_ENV` | `production` on the live site only |
| `RESEND_API_KEY` | Internal enquiry emails (verify visgrow.com.au in Resend) |
| (none) | Recipients are fixed in code: From+To admin@visgrow.com.au, Cc 0w38vzq@parser.zohocrm.com |
| `BLOB_READ_WRITE_TOKEN` | Admin image uploads (Vercel Blob) |
| `ADMIN_EMAIL/PASSWORD/NAME` | First admin account |
| `GOOGLE_PLACES_API_KEY`, `GOOGLE_PLACE_ID` | Optional Google reviews |
Stripe and cron variables are no longer used. Remove the Stripe webhook endpoint in the Stripe dashboard (account itself untouched).

## Build and run
```
npm ci
npm run build   # next build --webpack
npm run start
```
Node 20+ required (long-running Node server, not static export).

## Zoho action items
Whitelist the sender address (EMAIL_FROM) in the Zoho CRM email parser, then submit one test enquiry and map fields.

## Hosting: Crazy Domains compatibility
This stack is Next.js 16 + Payload CMS + Postgres. It needs a Node.js runtime, outbound HTTPS (Resend) and an external Postgres database.
- Standard shared / static hosting: NOT compatible.
- cPanel hosting: compatible only if it offers "Setup Node.js App" with Node 20+ and enough memory for `next build`. Not confirmed from Crazy Domains' public pages — ask their support before committing.
- Managed VPS: compatible (install Node 20, PM2, nginx reverse proxy, SSL via Let's Encrypt).
- Recommended: keep hosting on Vercel (already working, SSL, serverless forms/email) and point the Crazy Domains DNS (A / CNAME to Vercel) at it. Crazy Domains stays the registrar/DNS.
Enquiry processing needs a server runtime; it cannot run on static hosting.

## Deployment on a Node VPS
1. Install Node 20, nginx, PM2. 2. Clone repo, copy env vars into `.env.production` (never commit). 3. `npm ci && npm run build`.
4. `pm2 start "npm run start" --name visgrow`. 5. nginx proxy to port 3000, certbot for SSL.

## Known optional follow-ups
Scorecard PDF (after launch); DB copy cleanup via `npm run backup` (runtime filter already hides any discontinued wording);
delete test customer records once confirmed; remove unused `stripe` dependency.
