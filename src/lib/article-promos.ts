/**
 * What each article promotes in the box at the bottom.
 *
 * Mustafa picks one of these from a dropdown on the article in the admin, so a
 * blog for employers can promote a team workshop instead of a student Gap
 * Analysis. "Automatic" chooses a sensible one from who the article is for.
 *
 * The wording lives here so every box on the site stays consistent and nobody
 * has to type a web address. Each article can still override the heading and
 * the short paragraph.
 */

export type PromoKey =
  | "auto"
  | "gap"
  | "coaching"
  | "internship"
  | "workshop"
  | "employers"
  | "education"
  | "masterclass"
  | "scorecard"
  | "contact"
  | "none";

type Promo = {
  label: string;
  heading: string;
  text: string;
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
};

export const PROMOS: Record<Exclude<PromoKey, "auto" | "none">, Promo> = {
  gap: {
    label: "Career Strategy & Gap Analysis (students)",
    heading: "Rather have someone look at yours?",
    text: "Reading about it helps. Having someone read your actual resume and tell you what's wrong with it is faster, and we'll tell you honestly if you don't need us.",
    primary: { label: "Enquire about a Gap Analysis", href: "/students-graduates/career-strategy-gap-analysis" },
    secondary: { label: "Watch the free masterclass", href: "/masterclass" },
  },
  coaching: {
    label: "Ongoing Career Coaching (students)",
    heading: "Want someone in your corner?",
    text: "Fortnightly one-to-one sessions, built around your search, with honest feedback until it works.",
    primary: { label: "See Ongoing Career Coaching", href: "/students-graduates/career-coaching" },
    secondary: { label: "Take the free scorecard", href: "/scorecard" },
  },
  internship: {
    label: "Visgrow-Hosted Internship (students)",
    heading: "Need Australian experience on your resume?",
    text: "Supervised professional projects, honest feedback and a reference at the end.",
    primary: { label: "See the Hosted Internship", href: "/students-graduates/hosted-internships" },
    secondary: { label: "Talk to us first", href: "/contact" },
  },
  workshop: {
    label: "Book a workshop (teams and groups)",
    heading: "Want this for your team or group?",
    text: "We run these skills as live, practical workshops, tailored to your people and quoted to fit.",
    primary: { label: "Book a workshop", href: "/academy#book" },
    secondary: { label: "Talk to us", href: "/contact" },
  },
  employers: {
    label: "For employers (capability and workshops)",
    heading: "Building your team's capability?",
    text: "From workshops to emerging leader programs, we help capable people become confident ones.",
    primary: { label: "See what we do for employers", href: "/employers" },
    secondary: { label: "Talk to us", href: "/contact" },
  },
  education: {
    label: "For education partners",
    heading: "Help your students become work-ready.",
    text: "We work with education providers to close the gap between a qualification and a job.",
    primary: { label: "See our education partnerships", href: "/education-partners" },
    secondary: { label: "Talk to us", href: "/contact" },
  },
  masterclass: {
    label: "Free masterclass",
    heading: "Start with the free masterclass.",
    text: "The mistakes that get most applications filtered out before a human reads them. Free to watch.",
    primary: { label: "Watch the free masterclass", href: "/masterclass" },
    secondary: { label: "Take the free scorecard", href: "/scorecard" },
  },
  scorecard: {
    label: "Free job-readiness scorecard",
    heading: "How job-ready are you?",
    text: "Two minutes, twelve questions, and an honest answer about what to fix first.",
    primary: { label: "Take the free scorecard", href: "/scorecard" },
    secondary: { label: "Watch the free masterclass", href: "/masterclass" },
  },
  contact: {
    label: "Just get in touch",
    heading: "Want to talk it through?",
    text: "Tell us where you're stuck. A real person will come back to you within 24 hours.",
    primary: { label: "Contact us", href: "/contact" },
  },
};

/** The dropdown in the admin. */
export const PROMO_OPTIONS: { label: string; value: PromoKey }[] = [
  { label: "Automatic (based on who the article is for)", value: "auto" },
  ...(Object.entries(PROMOS) as [keyof typeof PROMOS, Promo][]).map(([value, p]) => ({
    label: p.label,
    value: value as PromoKey,
  })),
  { label: "Nothing (no box at the bottom)", value: "none" },
];

/** Resolves an article's choice into the box to show, or null for none. */
export function promoFor(
  choice: string | null | undefined,
  audience: "students" | "employers" | "education-partners",
  override?: { heading?: string | null; text?: string | null },
): Promo | null {
  let key = (choice || "auto") as PromoKey;
  if (key === "none") return null;
  if (key === "auto") {
    key = audience === "employers" ? "employers" : audience === "education-partners" ? "education" : "gap";
  }
  const base = PROMOS[key as keyof typeof PROMOS] ?? PROMOS.gap;
  return {
    ...base,
    heading: override?.heading?.trim() || base.heading,
    text: override?.text?.trim() || base.text,
  };
}
