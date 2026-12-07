import { getPayload } from "payload";
import config from "@payload-config";
import { guides as codeGuides, type Block, type Guide, type Topic } from "@/lib/guides";

/**
 * The Resources articles, read from the admin.
 *
 * If the articles table is empty (a fresh install before setup has run) or the
 * database can't be reached, the guides written into the code are used instead,
 * so the Resources page never goes blank.
 */

type Media = { url?: string | null; alt?: string | null } | number | null | undefined;

const mediaUrl = (m: Media): string | null =>
  m && typeof m === "object" && m.url ? m.url : null;

type ArticleDoc = {
  slug?: string | null;
  topic?: string | null;
  publishedOn?: string | null;
  title: string;
  blurb?: string | null;
  standfirst?: string | null;
  audience?: string | null;
  readTime?: string | null;
  coverImage?: Media;
  promo?: string | null;
  promoHeading?: string | null;
  promoText?: string | null;
  body?: Array<{
    blockType: string;
    text?: string | null;
    items?: { text?: string | null }[] | null;
    image?: Media;
    caption?: string | null;
  }> | null;
};

function toGuide(a: ArticleDoc): Guide | null {
  if (!a.slug || !a.title) return null;
  const body: Block[] = [];
  for (const b of a.body ?? []) {
    if (b.blockType === "heading" && b.text) body.push({ h: b.text });
    else if (b.blockType === "paragraph" && b.text) body.push({ p: b.text });
    else if (b.blockType === "list") {
      const items = (b.items ?? []).map((i) => i.text ?? "").filter(Boolean);
      if (items.length) body.push({ ul: items });
    } else if (b.blockType === "picture") {
      const src = mediaUrl(b.image);
      if (src) {
        const alt = (b.image && typeof b.image === "object" && b.image.alt) || b.caption || "";
        body.push({ img: { src, alt, caption: b.caption ?? undefined } });
      }
    }
  }
  const audience = (["students", "employers", "education-partners"] as const).includes(
    a.audience as "students",
  )
    ? (a.audience as Guide["audience"])
    : "students";
  return {
    slug: a.slug,
    topic: (a.topic as Topic) || "Job search",
    published: (a.publishedOn ?? new Date().toISOString()).slice(0, 10),
    title: a.title,
    blurb: a.blurb ?? "",
    audience,
    readTime: a.readTime || "5 min",
    standfirst: a.standfirst || undefined,
    body,
    image: mediaUrl(a.coverImage),
    promo: a.promo,
    promoHeading: a.promoHeading,
    promoText: a.promoText,
  };
}

/** Every article that should be visible, newest first. */
export async function getPublishedGuides(): Promise<Guide[]> {
  try {
    const payload = await getPayload({ config });
    const total = await payload.count({ collection: "articles" });
    // Nothing saved yet: use the guides in the code.
    if (total.totalDocs === 0) return codeFallback();

    const res = await payload.find({
      collection: "articles",
      where: { published: { equals: true } },
      sort: "-publishedOn",
      limit: 200,
      depth: 1,
    });
    return (res.docs as unknown as ArticleDoc[])
      .map(toGuide)
      .filter((g): g is Guide => Boolean(g && g.body?.length));
  } catch (err) {
    console.error("[visgrow:cms] articles failed, using the built-in guides:", err);
    return codeFallback();
  }
}

export async function getGuide(slug: string): Promise<Guide | null> {
  const all = await getPublishedGuides();
  return all.find((g) => g.slug === slug) ?? null;
}

const codeFallback = () =>
  codeGuides
    .filter((g) => g.body?.length)
    .sort((a, b) => b.published.localeCompare(a.published));
