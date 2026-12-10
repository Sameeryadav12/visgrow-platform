import type { Metadata } from "next";
import Link from "next/link";
import BuyButton from "@/components/BuyButton";
import CourseCatalogue,{ type CatalogueCourse } from "@/components/CourseCatalogue";
import { courseCents, courseIsReady, getPublishedCourses } from "@/lib/short-courses";
import { BUNDLE_BUY, BUNDLE_FREE } from "@/lib/bundle";
import { getPrograms, isAcceleratorOpen } from "@/lib/cms";
import { priceToCents } from "@/lib/stripe";
import { getPageCopy, t, list, seoFrom } from "@/lib/page-copy";

export const revalidate = 60;

const SEO_FALLBACK = {
  title: "Online Short Course Catalogue | Visgrow",
  description:
    "Short online courses that fix the skills employers actually notice: interviews, communication, teamwork and more. Self-paced, with a task, a quiz and a certificate. Pay online and start straight away.",
};

export async function generateMetadata(): Promise<Metadata> {
  const copy = await getPageCopy("/catalogue");
  return { ...seoFrom(copy, SEO_FALLBACK), alternates: { canonical: "/catalogue" } };
}

// What the page says until Mustafa changes it in the admin (Website pages > Short Courses).
const PAIN_DEFAULT = [
  {
    icon: "😶",
    title: "Strong degree, silent interviews",
    body: "You know the content. Then someone asks how you handle conflict and your mind goes blank.",
  },
  {
    icon: "📄",
    title: "Skills every job ad asks for",
    body: "Communication, teamwork, initiative. Nobody taught you how to show them, so your resume just claims them.",
  },
  {
    icon: "🔁",
    title: "Applying, waiting, hearing nothing",
    body: "Hundreds of applications that look like everyone else's. Different results need a different approach.",
  },
];

const BENEFITS_DEFAULT = [
  { icon: "🎯", title: "One skill at a time", body: "Pick the exact thing holding you back. No long program to sit through." },
  { icon: "🛠️", title: "A real task in every course", body: "You practise it, not just watch it. That is what makes it stick on interview day." },
  { icon: "🏅", title: "A certificate you can show", body: "Pass the quiz and download a certificate for your resume and LinkedIn." },
  { icon: "⚡", title: "Self-paced, on any device", body: "Learn when it suits you. Your tax invoice is emailed straight after you pay." },
];

// Which short URL the get-started page uses for each program.
const GET_STARTED_KEY: Record<string, string> = {
  "career-strategy-gap-analysis": "gap",
  "14-day-accelerator": "accelerator",
  "career-coaching": "coaching",
  "hosted-internships": "internship",
};

export default async function CataloguePage({
  searchParams,
}: {
  searchParams: Promise<{ payment?: string }>;
}) {
  const { payment } = await searchParams;
  const [programs, courses, acceleratorOpen, copy] = await Promise.all([
    getPrograms("student"),
    getPublishedCourses(),
    isAcceleratorOpen(),
    getPageCopy("/catalogue"),
  ]);
  const pain = list(copy?.pain?.items, PAIN_DEFAULT) as typeof PAIN_DEFAULT;
  const benefits = list(copy?.benefits?.items, BENEFITS_DEFAULT) as typeof BENEFITS_DEFAULT;

  const items: CatalogueCourse[] = courses.map((c) => ({
    slug: c.slug ?? String(c.id),
    title: c.title,
    tagline: c.tagline ?? "",
    free: Boolean(c.isFree),
    ready: courseIsReady(c),
    cents: courseCents(c),
    duration: c.duration ?? "",
    lessons: c.lessons?.length ?? 0,
  }));

  // Until at least one course is open for sale, don't promise "pay online, start now".
  const anyOpen = items.some((i) => i.free || i.ready);

  // The four built-in programs, plus any new program added in the admin with
  // "Show on the Short Courses page" ticked.
  const careerPrograms = (programs ?? []).filter(
    (p) => p?.slug && (GET_STARTED_KEY[p.slug] || p.showOnCatalogue),
  );

  return (
    <>
      <section className="bg-brand-gradient text-white">
        <div className="mx-auto max-w-[1100px] px-6 py-16 lg:px-10 lg:py-20">
          <nav aria-label="Breadcrumb" className="mb-6 text-[12.5px] font-semibold text-white/70">
            <Link href="/" className="hover:text-white">Home</Link>
            <span className="mx-2" aria-hidden="true">/</span>
            <span className="text-white">Short Courses</span>
          </nav>
          <span className="mb-4 block text-[13px] font-extrabold uppercase tracking-[2px] text-white/80">
            {t(copy?.hero?.eyebrow, "Online short courses")}
          </span>
          <h1 className="mb-4 max-w-[800px] text-[clamp(32px,4.6vw,54px)] leading-[1.04]">
            {t(copy?.hero?.heading, "The skills that get you hired. Fixed one course at a time.")}
          </h1>
          <p className="max-w-[660px] text-[17px] leading-[1.65] text-white/90">
            {t(
              copy?.hero?.body,
              "Employers rarely pass on you because of your degree. They pass on how you communicate, handle pressure and show up. These short, practical courses fix exactly that.",
            )}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#skills" className="rounded-full bg-white px-6 py-3 text-[14px] font-extrabold text-brand-purple">
              {t(copy?.hero?.primaryCtaLabel, "Browse the courses")}
            </a>
            <a href={anyOpen ? "#skills" : "#programs"} className="rounded-full border-2 border-white/70 px-6 py-3 text-[14px] font-extrabold text-white hover:bg-white/15">
              {anyOpen
                ? t(copy?.hero?.secondaryCtaLabel, `Buy ${BUNDLE_BUY}, get ${BUNDLE_FREE} free`)
                : "Start with a program"}
            </a>
          </div>
          <p className="mt-4 text-[13px] text-white/80">
            {anyOpen
              ? t(copy?.hero?.reassurance, "Pay online. Start straight away. Tax invoice emailed.")
              : "Courses are launching soon. Our programs are open now."}
          </p>
        </div>
      </section>

      {/* ------------------------------------------------------------ pain */}
      <section className="bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-[1100px] px-6 lg:px-10">
          <span className="mb-3 block text-[13px] font-extrabold uppercase tracking-[2px] text-brand-pink">
            {t(copy?.pain?.eyebrow, "Sound familiar?")}
          </span>
          <h2 className="mb-10 max-w-[720px] text-[clamp(28px,3.6vw,42px)] text-[var(--color-ink)]">
            {t(copy?.pain?.heading, "Being qualified isn't the same as being chosen.")}
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            {pain.map((c, i) => (
              <div key={`${c.title}-${i}`} className="rounded-[20px] bg-brand-lavender p-7">
                <span className="mb-3 block text-[28px]" aria-hidden="true">{c.icon}</span>
                <h3 className="mb-2 text-[19px] leading-snug text-[var(--color-ink)]">{c.title}</h3>
                <p className="text-[14.5px] leading-[1.65] text-brand-sub">{c.body}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 max-w-[720px] text-[16px] font-semibold leading-[1.65] text-[var(--color-ink)]">
            {t(copy?.pain?.closing, "The good news: these are skills, and skills can be learned. Quickly.")}
          </p>
        </div>
      </section>

      {/* -------------------------------------------------------- benefits */}
      <section className="bg-brand-lavender py-16 lg:py-20">
        <div className="mx-auto max-w-[1100px] px-6 lg:px-10">
          <span className="mb-3 block text-[13px] font-extrabold uppercase tracking-[2px] text-brand-pink">
            {t(copy?.benefits?.eyebrow, "What you get")}
          </span>
          <h2 className="mb-10 max-w-[720px] text-[clamp(28px,3.6vw,42px)] text-[var(--color-ink)]">
            {t(copy?.benefits?.heading, "Short enough to finish. Practical enough to use.")}
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((c, i) => (
              <div key={`${c.title}-${i}`} className="rounded-[18px] bg-white p-6">
                <span className="mb-3 block text-[26px]" aria-hidden="true">{c.icon}</span>
                <h3 className="mb-2 text-[17px] leading-snug text-[var(--color-ink)]">{c.title}</h3>
                <p className="text-[14px] leading-[1.6] text-brand-sub">{c.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------- skills */}
      <section id="skills" className="scroll-mt-24 bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-[1240px] px-6 lg:px-10">
          <span className="mb-3 block text-[13px] font-extrabold uppercase tracking-[2px] text-brand-pink">
            Choose your courses
          </span>
          <h2 className="mb-3 max-w-[760px] text-[clamp(28px,3.6vw,42px)] text-[var(--color-ink)]">
            Pick what&apos;s holding you back.
          </h2>
          <p className="mb-3 max-w-[640px] text-[16px] leading-[1.7] text-brand-sub">
            Self-paced, with a task and quiz in each, and a certificate when you finish.
          </p>
          {anyOpen ? (
            <p className="mb-10 inline-block rounded-full bg-white px-5 py-2 text-[13px] font-extrabold text-brand-purple">
              Buy {BUNDLE_BUY}, get {BUNDLE_FREE} free. Added automatically at checkout.
            </p>
          ) : (
            <p className="mb-10 inline-block rounded-full bg-white px-5 py-2 text-[13px] font-extrabold text-[#a15c00]">
              Launching soon. These courses open for enrolment shortly.
            </p>
          )}

          {payment === "cancelled" && (
            <p className="mb-8 rounded-[12px] bg-white p-4 text-center text-[14px] font-semibold text-brand-sub">
              No payment was taken. Your choices are still here whenever you&apos;re ready.
            </p>
          )}

          {items.length === 0 ? (
            <p className="rounded-[16px] bg-white p-10 text-center text-[15px] text-brand-sub">
              New courses are being added. Check back soon, or{" "}
              <Link href="/contact" className="font-bold text-brand-purple underline">tell us what you need</Link>.
            </p>
          ) : (
            <CourseCatalogue courses={items} />
          )}
        </div>
      </section>

      {/* ------------------------------------------------------- programs */}
      <section id="programs" className="scroll-mt-24 bg-brand-lavender py-16 lg:py-20">
        <div className="mx-auto max-w-[1240px] px-6 lg:px-10">
          <span className="mb-3 block text-[13px] font-extrabold uppercase tracking-[2px] text-brand-pink">
            Our other programs
          </span>
          <h2 className="mb-3 max-w-[720px] text-[clamp(28px,3.6vw,42px)] text-[var(--color-ink)]">
            Want more than a course? Work with Mustafa and the team.
          </h2>
          <p className="mb-10 max-w-[620px] text-[16px] leading-[1.7] text-brand-sub">
            From one focused session to six months of coaching, and real placements. Not sure which? Start with the Gap Analysis.
          </p>

          <div className="grid gap-6 md:grid-cols-2">
            {careerPrograms.map((p) => {
              const slug = p.slug as string;
              const cents = priceToCents(p.price);
              const isAcc = slug === "14-day-accelerator";
              const soon = isAcc && !acceleratorOpen;
              return (
                <article key={p.id} className="flex flex-col rounded-[20px] border-2 border-[var(--color-line)] bg-white p-7">
                  <div className="mb-4 flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-brand-lavender px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-brand-purple">
                      {p.price ? p.price : "Let's talk"}
                    </span>
                    {soon && (
                      <span className="rounded-full bg-[#fff4e5] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#a15c00]">
                        Coming soon
                      </span>
                    )}
                    {!soon && cents && (
                      <span className="rounded-full bg-[#e8f8f0] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#13804f]">
                        Pay online
                      </span>
                    )}
                  </div>
                  <h3 className="mb-2 text-[24px] leading-snug text-[var(--color-ink)]">{p.title}</h3>
                  {p.tagline && <p className="mb-4 text-[15px] leading-[1.65] text-brand-sub">{p.tagline}</p>}
                  {(p.includes ?? []).filter((i) => i.item).length > 0 && (
                    <ul className="mb-6 flex flex-col gap-2">
                      {(p.includes ?? [])
                        .filter((i) => i.item)
                        .slice(0, 3)
                        .map((i) => (
                          <li key={i.item} className="flex gap-2.5 text-[13.5px] leading-snug text-[var(--color-ink)]">
                            <span className="font-black text-[#1cae6f]" aria-hidden="true">✓</span>
                            {i.item}
                          </li>
                        ))}
                    </ul>
                  )}
                  <div className="mt-auto flex flex-wrap items-end gap-3">
                    {GET_STARTED_KEY[slug] ? (
                      <Link
                        href={`/get-started?program=${GET_STARTED_KEY[slug]}`}
                        className="rounded-[10px] bg-brand-gradient px-6 py-3 text-[14px] font-extrabold text-white"
                      >
                        {soon ? "Register your interest" : cents ? "Get started" : "Talk to us"}
                      </Link>
                    ) : cents ? (
                      <BuyButton programSlug={slug} label={p.ctaLabel || "Buy now"} className="w-full" />
                    ) : (
                      <Link
                        href="/contact"
                        className="rounded-[10px] bg-brand-gradient px-6 py-3 text-[14px] font-extrabold text-white"
                      >
                        Talk to us
                      </Link>
                    )}
                    {p.pageUrl && (
                      <Link
                        href={p.pageUrl}
                        className="rounded-[10px] bg-brand-lavender px-6 py-3 text-[14px] font-extrabold text-brand-purple hover:bg-brand-purple hover:text-white"
                      >
                        See the details →
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ----------------------------------------------- teams and free */}
      <section className="bg-white py-16">
        <div className="mx-auto grid max-w-[1100px] gap-6 px-6 md:grid-cols-2 lg:px-10">
          <div className="rounded-[20px] border-2 border-[var(--color-line)] p-7">
            <h2 className="mb-2 text-[22px] text-[var(--color-ink)]">Training a team or cohort?</h2>
            <p className="mb-5 text-[14.5px] leading-relaxed text-brand-sub">
              We run these skills as live workshops for student groups and workplace teams, quoted to fit.
            </p>
            <Link href="/academy#book" className="text-[14px] font-extrabold text-brand-purple hover:underline">
              Book a workshop →
            </Link>
          </div>
          <div className="rounded-[20px] border-2 border-[var(--color-line)] p-7">
            <h2 className="mb-2 text-[22px] text-[var(--color-ink)]">Just want to start free?</h2>
            <p className="mb-5 text-[14.5px] leading-relaxed text-brand-sub">
              Watch the free masterclass, or check how job-ready you are with the free scorecard.
            </p>
            <div className="flex flex-wrap gap-5">
              <Link href="/masterclass" className="text-[14px] font-extrabold text-brand-purple hover:underline">
                Free masterclass →
              </Link>
              <Link href="/scorecard" className="text-[14px] font-extrabold text-brand-purple hover:underline">
                Free scorecard →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
