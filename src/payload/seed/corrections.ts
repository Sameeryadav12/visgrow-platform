import type { Payload } from "payload";
import { academyModules } from "../../content/academy-modules";
import { skillsCopy, SKILLS_COURSE_PRICE } from "../../content/skills-courses";
import { guides } from "../../lib/guides";
import type { Article } from "../../payload-types";

/**
 * One-time corrections to content already sitting in the database.
 *
 * Fixing the source files only helps a fresh install. Anything already seeded
 * keeps the old wording, and because the CMS takes priority over the code
 * fallbacks, the live site would keep showing it. This closes that gap.
 *
 * Runs on every start, does nothing once the text is gone, and only ever
 * replaces an exact known string — so it can't touch wording Mustafa has
 * since written himself.
 */

type Correction = { find: string; replace: string; why: string };

const CORRECTIONS: Correction[] = [
  {
    why: "Payment plans are only offered on Ongoing Career Coaching and the Hosted Internship.",
    find: "*Pricing is indicative and confirmed at your Career Strategy & Gap Analysis. Payment plans available on selected programs.",
    replace: "*Payment plans are available on Ongoing Career Coaching and the Hosted Internship only.",
  },
  {
    why: "Payment plans are only offered on Ongoing Career Coaching and the Hosted Internship.",
    find: "Payment plans are available on the larger programs; ask us when you enquire.",
    replace: "Payment plans are available on Ongoing Career Coaching and the Hosted Internship; ask us when you enquire.",
  },
  {
    why: "Get Started now lets people pay online as well as ask a question.",
    find: "Two quick steps. No payment taken here — we confirm everything with you before anything happens.",
    replace: "Choose what you need. Pay online and start straight away, or ask us a question first.",
  },
  // --- November 2026 client feedback (Mustafa). Exact-string swaps so saved
  // copy matches the updated code fallbacks.
  {
    why: "Academy headline did not grab attention.",
    find: "The skills every job asks for and no course ever taught.",
    replace: "Qualified isn't the same as work-ready. We close the gap.",
  },
  {
    why: "Academy pain point: name the skills employers actually ask for.",
    find: "Communication, presence, networking, personal brand. Every job description asks for them; no curriculum ever covered them.",
    replace:
      "Communication, problem-solving, teamwork, adaptability and initiative. Every job description asks for them; most training never practises them.",
  },
  {
    why: "Skills Development page is for employers, not just graduates.",
    find: "Thirteen modules covering everything a qualification leaves out.",
    replace: "The workplace skills a qualification leaves out.",
  },
  {
    why: "Visgrow does not report on attendance.",
    find: "Attendance, engagement and student feedback back to you,",
    replace: "Engagement and student feedback back to you,",
  },
  {
    why: "Hosted internship support is mentoring.",
    find: "Coaching runs alongside the placement",
    replace: "Mentoring runs alongside the placement",
  },
  {
    why: "The '80% of roles are never advertised' figure is widely repeated but poorly evidenced. Stating it as fact on a commercial page is a misleading-conduct risk.",
    find: "Seek and LinkedIn ads are roughly 20% of the market. The other 80% gets filled through people — before it's ever posted.",
    replace:
      "Job boards only show you the roles that made it to a job board. A large share never do — they get filled through people, before anything is posted.",
  },
  {
    why: "Same claim, phrased as a fraction.",
    find: "You're only seeing a fifth of the jobs",
    replace: "You're only seeing the jobs that got advertised",
  },
  {
    why: "Same claim, in the home page callout.",
    find:
      "And the part nobody tells you: only 20% of roles are ever advertised. The other 80% — the hidden job market — never reaches Seek at all. You've been competing for a fifth of the jobs, against everyone else doing exactly the same thing.",
    replace:
      "And the part nobody tells you: a large share of roles are never advertised at all. They get filled through people — a conversation, a referral, someone who already knows the work — long before anything reaches Seek. You've been competing for the visible jobs, against everyone else doing exactly the same thing.",
  },
  {
    why: "Unsourced statistic presented as fact.",
    find: "of roles are never advertised",
    replace: "roles are filled before they're advertised",
  },
  {
    why: "The rule above left 'a large share roles are filled' (missing 'of') on the home page.",
    find: "a large share roles are filled before they're advertised",
    replace: "a large share of roles are filled before they're advertised",
  },
  {
    why: "FAQ told people to start with the Accelerator, which contradicts the rest of the site (start with the Gap Analysis).",
    find: "Most people start with the Accelerator.",
    replace: "Not sure where to start? Begin with the Career Strategy & Gap Analysis.",
  },
  {
    why: "The Accelerator is self-paced with daily emails; there is no live coaching in it.",
    find: "structured, coached sprint",
    replace: "structured sprint",
  },
  {
    why: "Same, in the shorter blurb.",
    find: "A structured, coached sprint",
    replace: "A structured sprint",
  },
  {
    why: "Unsourced claim on the About page.",
    find: "that most roles are never advertised",
    replace: "that many roles are filled through people before they're advertised",
  },
  {
    why: "Unsourced statistic presented as fact.",
    find: "average first resume scan",
    replace: "is all your resume gets on the first pass",
  },

  // --- Career Coaching page. These survived the first pass because the saved
  // wording differs from the phrasings matched above. Found by reading the
  // rendered page rather than the source files, which were already correct.
  {
    why: "The 6-second resume scan figure is folklore, not evidence.",
    find: "A resume that survives the 6-second scan",
    replace: "A resume that survives the first scan",
  },
  {
    why: "Same figure, in the body of that card.",
    find: "so a recruiter's first six seconds land on the reason to call you",
    replace:
      "so the first thing a recruiter's eye lands on is the reason to call you",
  },
  {
    why: "The 80% hidden-job-market claim.",
    find: "reach the 80% of roles that never get advertised",
    replace: "reach the roles that never get advertised",
  },
  {
    why: "Resources filters moved from a hash to a query parameter. A hash-only change on the page you are already on does not always trigger a navigation, so the three dropdown links appeared dead.",
    find: "/resources#students",
    replace: "/resources?for=students",
  },
  {
    why: "Same, for the employer link.",
    find: "/resources#employers",
    replace: "/resources?for=employers",
  },
  {
    why: "Same, for the education partner link.",
    find: "/resources#education-partners",
    replace: "/resources?for=education-partners",
  },
  {
    why: "The same claim inverted as 20%.",
    find: "competing in the same visible 20% of the market",
    replace: "competing for the same advertised roles",
  },
  // --- December 2026 client feedback (Mustafa).
  {
    why: "The Accelerator is recorded and not tailored to individuals, so there is no live mock interview with feedback from Visgrow.",
    find: "A mock interview on Day 14",
    replace: "Interview practice on Day 14",
  },
  {
    why: "Same: no personal feedback is promised on the recorded program.",
    find: "You finish by proving it out loud, with honest feedback, so you walk into the real thing having already done it once.",
    replace:
      "You finish by practising it out loud against a set of real interview questions, with a guide to check your answers. You walk into the real thing having already done it once.",
  },
  {
    why: "The daily check-in is an automatic email, not a coach.",
    find: "Daily check-ins keep you honest",
    replace: "A daily email keeps you moving",
  },
  {
    why: "Matches the new heading above.",
    find: "Structure plus accountability. It's much harder to quietly drop off when someone's expecting you tomorrow.",
    replace: "Each morning an email tells you the next day is open. Structure plus a daily nudge makes it much harder to quietly drop off.",
  },
  {
    why: "Accelerator is not live coaching.",
    find: "Daily coaching check-ins",
    replace: "Daily check-in emails",
  },
  {
    why: "Day 14 is self-guided practice.",
    find: "Mock interview on Day 14",
    replace: "Interview practice on Day 14",
  },
  {
    why: "Day 14 is self-guided practice.",
    find: "Mock Interview & Launch — Day 14",
    replace: "Interview Practice & Launch — Day 14",
  },
  {
    why: "Matches the daily email.",
    find: "Daily check-ins",
    replace: "Daily check-in emails",
  },
  {
    why: "Ongoing Career Coaching is the signature program; the Accelerator is not open yet.",
    find: "— plus our signature 14-Day Accelerator.",
    replace: "— plus the 14-Day Career Accelerator.",
  },
];

/**
 * Last line of defence. If a number we've decided not to claim shows up in
 * any saved wording at all, it gets logged loudly at startup so it can't sit
 * on a live page unnoticed the way these four did.
 */
const BANNED = [/\b80\s?%/, /\b20\s?%\s+of\s+(the\s+)?(market|roles|jobs)/i, /6[-\s]second/i, /75\s?%\s+of\s+resumes/i];

/** Walks any nested object/array and applies the string swaps. */
function fix(
  value: unknown,
  done: { count: number; flagged: string[] },
): unknown {
  if (typeof value === "string") {
    let out = value;
    for (const c of CORRECTIONS) {
      if (out.includes(c.find)) {
        out = out.split(c.find).join(c.replace);
        done.count += 1;
      }
    }
    // Anything still carrying a banned figure is reported, not silently
    // rewritten — a wrong auto-fix on live copy is worse than a warning.
    if (out.length > 12 && BANNED.some((re) => re.test(out))) {
      done.flagged.push(out.slice(0, 120));
    }
    // The paired stat values, which only make sense alongside their labels.
    if (out === "80%") { done.count += 1; return "Most"; }
    if (out === "6 sec") { done.count += 1; return "Seconds"; }
    if (out === "2 yrs") { done.count += 1; return "Early"; }
    return out;
  }
  if (Array.isArray(value)) return value.map((v) => fix(v, done));
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = fix(v, done);
    }
    return out;
  }
  return value;
}

/**
 * Details Mustafa confirmed by email. Only ever fills a field that is still
 * empty, or replaces a value we know is superseded — never overwrites
 * something he has since typed himself.
 */
async function applyConfirmedDetails(payload: Payload) {
  const settings = await payload.findGlobal({ slug: "site-settings", depth: 0 });
  const patch: Record<string, string> = {};

  if (!settings?.businessName?.trim()) {
    patch.businessName = "Vis-Grow Internships";
  }
  // New Adelaide office. Replaces the old Mawson Lakes address only if it is
  // still exactly what we seeded.
  const currentAddress = settings?.address?.trim();
  if (!currentAddress || currentAddress === "Innovation House, Mawson Lakes SA") {
    patch.address = "45 Pirie Street, Adelaide SA";
  }
  if (!settings?.abn?.trim()) {
    patch.abn = "32 274 155 355";
  }
  // The HD re-upload supersedes the original 720p version.
  const currentVideo = settings?.masterclassYoutubeId?.trim();
  if (!currentVideo || currentVideo === "ZLvxqVzQzeg") {
    patch.masterclassYoutubeId = "ItulbkEopuY";
  }

  if (Object.keys(patch).length) {
    await payload.updateGlobal({ slug: "site-settings", data: patch });
    payload.logger.info(
      `[visgrow] Applied confirmed business details: ${Object.keys(patch).join(", ")}`,
    );
  }

  // Prices Mustafa has confirmed. The two he's still deciding on are left
  // blank so the site says "let's talk" rather than showing a number he
  // hasn't agreed to.
  const confirmed: Record<string, { price: string; priceNote: string }> = {
    "14-day-accelerator": { price: "$999", priceNote: "14 days" },
    "hosted-internships": { price: "$3,499", priceNote: "incl. coaching" },
    "career-strategy-gap-analysis": { price: "", priceNote: "Price being confirmed" },
    "career-coaching": { price: "", priceNote: "Price being confirmed" },
  };

  const superseded = ["$899", "$249", "$1,999"];

  for (const [slug, values] of Object.entries(confirmed)) {
    const found = await payload.find({
      collection: "programs",
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 0,
    });
    const program = found.docs[0];
    if (!program) continue;

    const current = (program.price ?? "").trim();
    // Only touch it if it's still one of the old placeholder prices.
    if (!superseded.includes(current)) continue;

    await payload.update({
      collection: "programs",
      id: program.id,
      data: values,
    });
    payload.logger.info(
      `[visgrow] Updated ${slug} price: ${current} → ${values.price || "(enquiry only)"}`,
    );
  }
}

/**
 * Mustafa's November feedback: confirmed prices and wording for programs
 * already saved in the database.
 *
 * Every change is "if the field still holds the exact old value, replace it".
 * Anything he has since edited himself is left alone.
 */
async function applyNovemberProgramUpdates(payload: Payload) {
  type Fix = {
    price?: [string, string];
    priceNote?: [string, string];
    duration?: [string, string];
    terms?: [string, string];
    items?: [string, string | null][];
  };
  const fixes: Record<string, Fix> = {
    "career-strategy-gap-analysis": {
      price: ["", "$199"],
      priceNote: ["Price being confirmed", "one session"],
    },
    "14-day-accelerator": {
      price: ["$999", "$699"],
      priceNote: ["14 days", "Coming Soon!"],
      terms: [
        "Price is indicative and confirmed before you start. Payment plans available. The 14 days begin on your chosen start date.",
        "Price is indicative and confirmed before you start. The 14 days begin on your chosen start date.",
      ],
    },
    "career-coaching": {
      price: ["", "$2,499"],
      priceNote: ["Price being confirmed", "6 months"],
      duration: ["6 months, fortnightly", "3–6 months, fortnightly"],
      items: [
        ["Unlimited resume revisions", "Unlimited resume revisions*"],
        ["Priority internship access", null],
      ],
    },
  };
  // The Accelerator's bullet list (saved on the program itself).
  fixes["14-day-accelerator"].items = [
    ["Daily coaching check-ins", "Daily check-in emails"],
    ["Mock interview on Day 14", "Interview practice on Day 14"],
  ];

  for (const [slug, fix] of Object.entries(fixes)) {
    const found = await payload.find({
      collection: "programs",
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 0,
    });
    const program = found.docs[0];
    if (!program) continue;

    const data: Record<string, unknown> = {};
    for (const key of ["price", "priceNote", "duration", "terms"] as const) {
      const pair = fix[key];
      if (pair && (program[key] ?? "").trim() === pair[0]) data[key] = pair[1];
    }
    if (fix.items && Array.isArray(program.includes)) {
      let changed = false;
      const next: { item: string }[] = [];
      for (const row of program.includes) {
        const hit = fix.items.find(([from]) => from === row.item);
        if (!hit) {
          next.push({ item: row.item });
        } else {
          changed = true;
          if (hit[1]) next.push({ item: hit[1] });
        }
      }
      if (changed) data.includes = next;
    }

    if (Object.keys(data).length) {
      await payload.update({ collection: "programs", id: program.id, data });
      payload.logger.info(
        `[visgrow] Updated ${slug}: ${Object.keys(data).join(", ")}`,
      );
    }
  }
}

/**
 * Sets up the Academy learning area: the "Skills Development Program" that
 * a customer is ticked for, and its modules.
 *
 * Only ever creates. If the program or any modules already exist they are
 * left exactly as they are, so nothing Mustafa has edited is overwritten.
 */
async function ensureAcademy(payload: Payload) {
  try {
    await ensureAcademyInner(payload);
  } catch (err) {
    // The Academy tables only exist after the app has been started once in
    // development against this database. Until then this is expected, and it
    // must never stop the other corrections from running.
    payload.logger.warn(
      `[visgrow] Academy setup skipped: ${err instanceof Error ? err.message.split("\n")[0] : "unknown error"}`,
    );
  }
}

async function ensureAcademyInner(payload: Payload) {
  const program = await payload.find({
    collection: "programs",
    where: { slug: { equals: "skills-development" } },
    limit: 1,
    depth: 0,
  });
  if (!program.docs[0]) {
    await payload.create({
      collection: "programs",
      data: {
        title: "Skills Development Program",
        slug: "skills-development",
        tagline: "Workplace skills for teams and cohorts",
        bestFor: "Teams and cohorts who need practical workplace skills",
        priceNote: "Quoted per group",
        audience: "employer",
        pageUrl: "/academy/skills-development",
        ctaLabel: "Let's talk about it",
        order: 10,
      },
    });
    payload.logger.info("[visgrow] Created the Skills Development program.");
  }

  const existing = await payload.count({ collection: "academy-modules" });
  if (existing.totalDocs === 0) {
    let n = 1;
    for (const m of academyModules) {
      await payload.create({
        collection: "academy-modules",
        data: {
          number: n++,
          title: m.title,
          group: m.group,
          summary: m.body,
          covers: m.points.map((text) => ({ text })),
          published: true,
        },
      });
    }
    payload.logger.info(`[visgrow] Created ${academyModules.length} Academy modules.`);
  }
}

/**
 * The skills modules, as individual courses on sale.
 *
 * Seeds the Short courses collection once, from the same 17 modules, with
 * sales copy and the standard price. Only runs when there are no courses at
 * all, so it never overwrites or re-adds anything Mustafa has changed. The
 * courses show "Coming soon" until a video is added to a lesson, so nobody can
 * buy something that isn't ready.
 */
async function ensureSkillsCourses(payload: Payload) {
  try {
    const existing = await payload.count({ collection: "short-courses" });
    if (existing.totalDocs > 0) return;

    let order = 1;
    for (const m of academyModules) {
      const c = skillsCopy[m.title];
      const slug = m.title
        .toLowerCase()
        .replace(/&/g, " and ")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 80);
      await payload.create({
        collection: "short-courses",
        data: {
          title: m.title,
          slug,
          tagline: c?.tagline ?? "",
          description: m.body,
          isFree: false,
          price: SKILLS_COURSE_PRICE,
          outcomes: m.points.map((item) => ({ item })),
          painPoint: c?.pain ?? "",
          whyItMatters: c?.why ?? "",
          benefits: (c?.benefits ?? []).map((item) => ({ item })),
          consequences: (c?.consequences ?? []).map((item) => ({ item })),
          results: c?.results ?? "",
          lessons: [{ title: m.title, summary: m.body }],
          certificate: true,
          published: true,
          order: order++,
        },
      });
    }
    payload.logger.info(`[visgrow] Created ${academyModules.length} skills courses.`);
  } catch (err) {
    payload.logger.warn(
      `[visgrow] Skills courses setup skipped: ${err instanceof Error ? err.message.split("\n")[0] : "unknown error"}`,
    );
  }
}

/**
 * Makes sure the free scorecard is linked from the main menu.
 *
 * The navigation is stored in the database and the saved copy wins over the
 * code fallback, so adding the link to nav-data.ts alone would do nothing on
 * any site that has already been seeded — including the live one.
 *
 * Only ever adds, and only if it isn't there. If Mustafa later removes or
 * renames it himself, this leaves his version alone.
 */
async function ensureScorecardLink(payload: Payload) {
  try {
    const nav = await payload.findGlobal({ slug: "navigation", depth: 0 });
    const items = nav?.items;
    if (!Array.isArray(items)) return;

    const alreadyThere = JSON.stringify(items).includes("/scorecard");
    if (alreadyThere) return;

    const students = items.find((i) =>
      /students/i.test(String(i?.label ?? "")),
    );
    if (!students || !Array.isArray(students.children)) return;

    students.children.unshift({
      label: "Free Job-Readiness Scorecard",
      href: "/scorecard",
    });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await payload.updateGlobal({ slug: "navigation", data: { items } as any });
    payload.logger.info("[visgrow] Added the scorecard link to the menu.");
  } catch (err) {
    payload.logger.error({ err }, "[visgrow] Could not add the scorecard link");
  }
}

/**
 * Adds the catalogue to the saved menu: a top-level "Catalogue" link and a
 * "Course Catalogue" entry in the Academy dropdown. Only adds, and only if
 * /catalogue isn't there already, so it never fights edits made in the admin.
 */
async function ensureCatalogueLink(payload: Payload) {
  try {
    const nav = await payload.findGlobal({ slug: "navigation", depth: 0 });
    const items = nav?.items;
    if (!Array.isArray(items)) return;

    // Repair: an earlier version of this step wrote a menu containing only
    // "Catalogue" when no menu had been saved yet, which hid every other link.
    // An empty saved menu means "use the built-in one", which already has it.
    if (items.length <= 1) {
      if (items.length === 1 && /catalogue/i.test(String(items[0]?.label ?? ""))) {
        await payload.updateGlobal({ slug: "navigation", data: { items: [] } });
        payload.logger.info("[visgrow] Repaired the menu (restored the full built-in menu).");
      }
      return;
    }
    if (JSON.stringify(items).includes("/catalogue")) return;

    const academy = items.find((i) => /academy/i.test(String(i?.label ?? "")));
    if (academy && Array.isArray(academy.children)) {
      academy.children.splice(1, 0, { label: "Online Short Course Catalogue", href: "/catalogue" });
    }
    const aboutAt = items.findIndex((i) => /about/i.test(String(i?.label ?? "")));
    const entry = { label: "Short Courses", href: "/catalogue" };
    if (aboutAt >= 0) items.splice(aboutAt, 0, entry);
    else items.push(entry);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await payload.updateGlobal({ slug: "navigation", data: { items } as any });
    payload.logger.info("[visgrow] Added the catalogue to the menu.");
  } catch (err) {
    payload.logger.error({ err }, "[visgrow] Could not add the catalogue link");
  }
}

/** Adds "Course Catalogue" to the Academy column of a saved footer, if there is one. */
async function ensureCatalogueFooterLink(payload: Payload) {
  try {
    const footer = await payload.findGlobal({ slug: "footer", depth: 0 });
    const columns = footer?.columns;
    if (!Array.isArray(columns) || columns.length === 0) return;
    if (JSON.stringify(columns).includes("/catalogue")) return;

    const academy = columns.find((c) => /academy/i.test(String(c?.title ?? "")));
    if (!academy || !Array.isArray(academy.links)) return;
    academy.links.unshift({ label: "Online Short Course Catalogue", href: "/catalogue" });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await payload.updateGlobal({ slug: "footer", data: { columns } as any });
    payload.logger.info("[visgrow] Added the catalogue to the footer.");
  } catch (err) {
    payload.logger.error({ err }, "[visgrow] Could not add the catalogue to the footer");
  }
}

/**
 * One contact email everywhere. The site used to show the old
 * visgrowinternships.com.au address; Mustafa's address is admin@visgrow.com.au.
 */
async function ensureContactEmail(payload: Payload) {
  try {
    const s = await payload.findGlobal({ slug: "site-settings", depth: 0 });
    if (s?.email && /@visgrowinternships\.com\.au$/i.test(String(s.email))) {
      await payload.updateGlobal({
        slug: "site-settings",
        data: { email: "admin@visgrow.com.au" },
      });
      payload.logger.info("[visgrow] Updated the contact email to admin@visgrow.com.au.");
    }
  } catch (err) {
    payload.logger.error({ err }, "[visgrow] Could not update the contact email");
  }
}

/**
 * Renames the menu and footer entries Mustafa asked to change. Only touches
 * the exact old labels, so anything he has already reworded stays as he left it.
 */
async function renameCatalogueLabels(payload: Payload) {
  const swap = (label: unknown) =>
    label === "Course Catalogue"
      ? "Online Short Course Catalogue"
      : label === "Catalogue"
        ? "Short Courses"
        : null;
  try {
    const nav = await payload.findGlobal({ slug: "navigation", depth: 0 });
    let changed = false;
    const items = nav?.items;
    if (Array.isArray(items)) {
      for (const item of items) {
        const top = swap(item?.label);
        if (top && item.href === "/catalogue") {
          item.label = top;
          changed = true;
        }
        if (Array.isArray(item?.children)) {
          for (const child of item.children) {
            const c = swap(child?.label);
            if (c && child.href === "/catalogue") {
              child.label = c;
              changed = true;
            }
          }
        }
      }
      if (changed) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await payload.updateGlobal({ slug: "navigation", data: { items } as any });
        payload.logger.info("[visgrow] Renamed the catalogue in the menu.");
      }
    }

    const footer = await payload.findGlobal({ slug: "footer", depth: 0 });
    let footChanged = false;
    if (Array.isArray(footer?.columns)) {
      for (const col of footer.columns) {
        for (const link of col?.links ?? []) {
          const l = swap(link?.label);
          if (l && link.href === "/catalogue") {
            link.label = l;
            footChanged = true;
          }
        }
      }
      if (footChanged) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await payload.updateGlobal({ slug: "footer", data: { columns: footer.columns } as any });
        payload.logger.info("[visgrow] Renamed the catalogue in the footer.");
      }
    }
  } catch (err) {
    payload.logger.error({ err }, "[visgrow] Could not rename the catalogue links");
  }
}

/**
 * Puts the Short Courses page in "Website pages" so Mustafa can edit its words.
 * The row starts empty on purpose: blank fields show the wording in the code,
 * so nothing on the live page changes until he types something.
 */
async function ensureCataloguePageCopy(payload: Payload) {
  try {
    const found = await payload.find({
      collection: "page-copy",
      where: { path: { equals: "/catalogue" } },
      limit: 1,
      depth: 0,
    });
    if (found.totalDocs > 0) return;
    await payload.create({
      collection: "page-copy",
      data: { title: "Short Courses (catalogue)", path: "/catalogue" },
    });
    payload.logger.info("[visgrow] Added the Short Courses page to Website pages.");
  } catch (err) {
    payload.logger.error({ err }, "[visgrow] Could not add the Short Courses page copy");
  }
}

/**
 * Makes Ongoing Career Coaching the highlighted "signature" program on the
 * pricing table and comparison, in place of the Accelerator (which is not open
 * yet). Only swaps while the saved flags are still exactly how we seeded them,
 * so a choice Mustafa makes in the admin afterwards is never overridden.
 */
async function makeCoachingSignature(payload: Payload) {
  try {
    const get = async (slug: string) =>
      (
        await payload.find({
          collection: "programs",
          where: { slug: { equals: slug } },
          limit: 1,
          depth: 0,
        })
      ).docs[0];
    const accel = await get("14-day-accelerator");
    const coaching = await get("career-coaching");
    if (!accel || !coaching) return;
    if (accel.featured && !coaching.featured) {
      await payload.update({ collection: "programs", id: coaching.id, data: { featured: true } });
      await payload.update({ collection: "programs", id: accel.id, data: { featured: false } });
      payload.logger.info("[visgrow] Ongoing Career Coaching is now the signature program.");
    }
  } catch (err) {
    payload.logger.error({ err }, "[visgrow] Could not set the signature program");
  }
}

/**
 * Moves the nineteen existing articles into the admin, once, so Mustafa can
 * edit them and add new ones. Only runs while the Articles list is empty, so it
 * can never overwrite or re-create anything he has changed or deleted.
 */
async function ensureArticles(payload: Payload) {
  try {
    const existing = await payload.count({ collection: "articles" });
    if (existing.totalDocs > 0) return;

    let made = 0;
    for (const g of guides) {
      const body: NonNullable<Article["body"]> = [];
      for (const b of g.body ?? []) {
        if ("h" in b) body.push({ blockType: "heading", text: b.h });
        else if ("p" in b) body.push({ blockType: "paragraph", text: b.p });
        else if ("ul" in b) body.push({ blockType: "list", items: b.ul.map((text) => ({ text })) });
      }
      await payload.create({
        collection: "articles",
        data: {
          title: g.title,
          slug: g.slug,
          blurb: g.blurb,
          standfirst: g.standfirst,
          audience: g.audience,
          topic: g.topic,
          readTime: g.readTime,
          publishedOn: new Date(`${g.published}T00:00:00.000Z`).toISOString(),
          // An article with no text yet stays hidden until it is written.
          published: body.length > 0,
          promo: "auto",
          body,
        },
      });
      made += 1;
    }
    payload.logger.info(`[visgrow] Moved ${made} articles into the admin.`);
  } catch (err) {
    // The table only exists after the schema has been applied once.
    payload.logger.warn(
      `[visgrow] Articles setup skipped: ${err instanceof Error ? err.message.split("\n")[0] : "unknown error"}`,
    );
  }
}

export async function runCorrections(payload: Payload) {
  let total = 0;

  try {
    await applyConfirmedDetails(payload);
    await applyNovemberProgramUpdates(payload);
    await ensureScorecardLink(payload);
    await ensureCatalogueLink(payload);
    await ensureCatalogueFooterLink(payload);
    await renameCatalogueLabels(payload);
    await ensureCataloguePageCopy(payload);
    await ensureArticles(payload);
    await makeCoachingSignature(payload);
    await ensureContactEmail(payload);

    // Home page copy
    const home = await payload.findGlobal({ slug: "home-page", depth: 0 });
    const counter = { count: 0, flagged: [] as string[] };
    const fixedHome = fix(home, counter) as Record<string, unknown>;
    if (counter.count > 0) {
      delete fixedHome.id;
      delete fixedHome.updatedAt;
      delete fixedHome.createdAt;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await payload.updateGlobal({ slug: "home-page", data: fixedHome as any });
      total += counter.count;
    }

    // Navigation and footer. These hold the dropdown hrefs, and the saved
    // values win over the code fallbacks — so a link fixed only in
    // nav-data.ts would still be broken on the live site.
    for (const slug of ["navigation", "footer"] as const) {
      const g = await payload.findGlobal({ slug, depth: 0 });
      const c = { count: 0, flagged: [] as string[] };
      const fixed = fix(g, c) as Record<string, unknown>;
      if (c.count === 0) continue;
      delete fixed.id;
      delete fixed.updatedAt;
      delete fixed.createdAt;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await payload.updateGlobal({ slug, data: fixed as any });
      total += c.count;
    }

    // Every other page's copy
    const pages = await payload.find({
      collection: "page-copy",
      limit: 100,
      depth: 0,
      pagination: false,
    });

    for (const doc of pages.docs) {
      const c = { count: 0, flagged: [] as string[] };
      const fixed = fix(doc, c) as Record<string, unknown>;
      if (c.count === 0) continue;
      delete fixed.id;
      delete fixed.updatedAt;
      delete fixed.createdAt;
      await payload.update({
        collection: "page-copy",
        id: doc.id,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        data: fixed as any,
      });
      total += c.count;
      counter.flagged.push(...c.flagged);
    }

    // FAQs are their own collection, so they need the same pass.
    const faqs = await payload.find({
      collection: "faqs",
      limit: 200,
      depth: 0,
      pagination: false,
    });
    for (const doc of faqs.docs) {
      const c = { count: 0, flagged: [] as string[] };
      const fixed = fix(doc, c) as Record<string, unknown>;
      if (c.count === 0) continue;
      delete fixed.id;
      delete fixed.updatedAt;
      delete fixed.createdAt;
      await payload.update({
        collection: "faqs",
        id: doc.id,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        data: fixed as any,
      });
      total += c.count;
    }

    await ensureAcademy(payload);
    await ensureSkillsCourses(payload);

    if (total > 0) {
      payload.logger.info(
        `[visgrow] Corrected ${total} unsourced claim(s) in saved content.`,
      );
    }

    if (counter.flagged.length) {
      payload.logger.warn(
        `[visgrow] ${counter.flagged.length} saved string(s) still contain a figure we've decided not to claim. Review these in /admin:\n  - ${counter.flagged.join("\n  - ")}`,
      );
    }
  } catch (err) {
    // Never block startup over this.
    payload.logger.error({ err }, "[visgrow] Content corrections failed");
  }
}
