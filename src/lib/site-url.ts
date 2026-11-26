/**
 * The public address of this deployment, with no trailing slash.
 *
 * Used for links inside emails (sign-in links) and for Stripe's return
 * addresses. Getting this wrong is quietly serious: a sign-in link that
 * points at the wrong site simply doesn't work, and nothing logs an error.
 *
 * Order of preference:
 * 1. NEXT_PUBLIC_SITE_URL, if set. This is the explicit choice.
 * 2. On Vercel, the deployment's own address, so a preview build's emails
 *    link back to that preview rather than to localhost.
 * 3. localhost, for development.
 */
export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");

  const host =
    process.env.VERCEL_ENV === "production"
      ? process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL
      : process.env.VERCEL_BRANCH_URL || process.env.VERCEL_URL;
  if (host) return `https://${host.replace(/^https?:\/\//, "")}`;

  return "http://localhost:3000";
}
