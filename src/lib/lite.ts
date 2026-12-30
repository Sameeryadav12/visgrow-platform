/**
 * The "launch" version of the website is a marketing and enquiry site only.
 * These services and features are discontinued for now and must never appear.
 *
 * Most wording lives in code, but some lives in the CMS database (page copy,
 * FAQs, menus, programs). That database text was written when the full
 * platform existed. Rather than trusting every saved sentence has been
 * cleaned, the site checks text against this list as it renders and falls back
 * to the clean wording in the code if a saved sentence mentions anything
 * discontinued. It is a safety net, not a substitute for cleaning the content.
 */
export const DISCONTINUED_RE = new RegExp(
  [
    "accelerator",
    "14[- ]day",
    "short[- ]courses?",
    "online (short )?courses?",
    "course catalogue",
    "self[- ]paced",
    "(customer|student|learner|my|your|the|member) portal",
    "portal link",
    "sign[- ]?in\\b",
    "log[- ]?in\\b",
    "learning (management )?(platform|system)",
    "\\blms\\b",
    "pay (online|now|and start)",
    "buy (now|this course)",
    "checkout",
    "stripe",
    "tax invoice",
    "invoice (is )?emailed",
    "start (straight|right) away",
    "my courses",
    "17 (short |online )?courses",
    "dashboard",
    "automated (email|enrol|onboard)",
    "certificate when you",
  ].join("|"),
  "i",
);

export const isDiscontinued = (text: unknown): boolean => {
  if (typeof text === "string") return DISCONTINUED_RE.test(text);
  if (text == null) return false;
  try {
    return DISCONTINUED_RE.test(JSON.stringify(text));
  } catch {
    return false;
  }
};

/** Pages that no longer exist. Menus and footers are cleaned of links to them. */
export const REMOVED_PATHS = [
  "/students-graduates/14-day-accelerator",
  "/catalogue",
  "/academy/courses",
  "/sign-in",
  "/portal",
  "/my-program",
  "/my-academy",
  "/my-courses",
  "/payment",
];

export const isRemovedHref = (href: unknown): boolean =>
  typeof href === "string" &&
  REMOVED_PATHS.some((p) => href === p || href.startsWith(`${p}/`) || href.startsWith(`${p}?`) || href.startsWith(`${p}#`));
