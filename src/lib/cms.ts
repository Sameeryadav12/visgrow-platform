import { getPayload } from "payload";
import config from "@payload-config";
import { unstable_cache } from "next/cache";
import { isDiscontinued, isRemovedHref } from "@/lib/lite";

/**
 * Read helpers for the front end.
 *
 * Every one of these swallows its errors and returns a fallback. A CMS
 * outage must never take the marketing site down — a page with slightly
 * stale copy still sells; a 500 page sells nothing.
 */

async function safe<T>(label: string, fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    console.error(`[visgrow:cms] ${label} failed, using fallback:`, err);
    return fallback;
  }
}

export type Audience = "student" | "employer" | "education";

export const getPrograms = (audience: Audience = "student") =>
  safe(
    `programs(${audience})`,
    async () => {
      const payload = await getPayload({ config });
      const res = await payload.find({
        collection: "programs",
        where: { audience: { equals: audience } },
        sort: "order",
        limit: 50,
        depth: 0,
      });
      // The Accelerator is discontinued: never list it, whatever the database says.
      return res.docs.filter((p) => !isDiscontinued(`${p.slug} ${p.title}`));
    },
    [],
  );

export const getProgramBySlug = (slug: string) =>
  safe(
    `program(${slug})`,
    async () => {
      const payload = await getPayload({ config });
      const res = await payload.find({
        collection: "programs",
        where: { slug: { equals: slug } },
        limit: 1,
        depth: 0,
      });
      const doc = res.docs[0] ?? null;
      return doc && !isDiscontinued(`${doc.slug} ${doc.title}`) ? doc : null;
    },
    null,
  );

export const getTestimonials = (audience: Audience | "featured" = "student") =>
  safe(
    `testimonials(${audience})`,
    async () => {
      const payload = await getPayload({ config });
      const res = await payload.find({
        collection: "testimonials",
        where:
          audience === "featured"
            ? { featured: { equals: true } }
            : { audience: { equals: audience } },
        sort: "order",
        limit: 50,
        depth: 1,
      });
      return res.docs.filter((d) => !isDiscontinued(JSON.stringify({ q: d.quote, r: d.role })));
    },
    [],
  );

export const getFaqs = (audience: Audience | "all" = "student") =>
  safe(
    `faqs(${audience})`,
    async () => {
      const payload = await getPayload({ config });
      const res = await payload.find({
        collection: "faqs",
        where:
          audience === "all"
            ? {}
            : { or: [{ audience: { equals: audience } }, { audience: { equals: "all" } }] },
        sort: "order",
        limit: 60,
        depth: 0,
      });
      // Hide any saved FAQ that still talks about a discontinued service.
      return res.docs.filter((d) => !isDiscontinued(`${d.question} ${JSON.stringify(d.answer ?? "")}`));
    },
    [],
  );

export const getCompanyLogos = () =>
  safe(
    "companyLogos",
    async () => {
      const payload = await getPayload({ config });
      const res = await payload.find({
        collection: "company-logos",
        where: { active: { equals: true } },
        sort: "order",
        limit: 60,
        depth: 1,
      });
      return res.docs;
    },
    [],
  );

export const getSiteSettings = () =>
  safe(
    "siteSettings",
    async () => {
      const payload = await getPayload({ config });
      return await payload.findGlobal({ slug: "site-settings", depth: 0 });
    },
    null,
  );

export const getFooter = () =>
  safe(
    "footer",
    async () => {
      const payload = await getPayload({ config });
      const f = await payload.findGlobal({ slug: "footer", depth: 0 });
      return cleanLinks(f);
    },
    null,
  );

export const getNavigation = () =>
  safe(
    "navigation",
    async () => {
      const payload = await getPayload({ config });
      const n = await payload.findGlobal({ slug: "navigation", depth: 0 });
      return cleanLinks(n);
    },
    null,
  );

/**
 * Resolves a company logo to an image path, whether it was uploaded
 * through the admin or points at a file already in /public.
 */
export function logoSrc(doc: {
  logoPath?: string | null;
  logo?: unknown;
}): string | null {
  if (doc.logoPath) return doc.logoPath;
  const media = doc.logo as { url?: string } | null | undefined;
  return media?.url ?? null;
}

/** Cached wrapper for data that rarely changes within a request burst. */
export const getCachedCompanyLogos = unstable_cache(getCompanyLogos, ["company-logos"], {
  revalidate: 60,
  tags: ["company-logos"],
});

/**
 * Removes, from a saved menu or footer, every link to a page that no longer
 * exists or that mentions a discontinued service. Walks the whole structure so
 * it works whatever the shape of the saved menu.
 */
function cleanLinks<T>(value: T): T {
  const walk = (v: unknown): unknown => {
    if (Array.isArray(v)) {
      return v
        .filter((item) => {
          if (item && typeof item === "object") {
            const o = item as Record<string, unknown>;
            const href = o.href ?? o.url ?? o.link;
            if (isRemovedHref(href)) return false;
            const label = o.label ?? o.title ?? o.text;
            if (typeof label === "string" && isDiscontinued(label)) return false;
          }
          return true;
        })
        .map(walk);
    }
    if (v && typeof v === "object") {
      return Object.fromEntries(Object.entries(v as Record<string, unknown>).map(([k, x]) => [k, walk(x)]));
    }
    return v;
  };
  return walk(value) as T;
}
