import type { Metadata } from "next";
import Link from "next/link";
import CourseCatalogue, { type CatalogueCourse } from "@/components/CourseCatalogue";
import { courseCents, courseIsReady, getPublishedCourses } from "@/lib/short-courses";
import { BUNDLE_BUY, BUNDLE_FREE } from "@/lib/bundle";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Skills Development Catalogue | Visgrow Academy",
  description:
    "Soft-skills courses you can take one at a time. Communication, teamwork, time management and more. Pay online and start straight away.",
  alternates: { canonical: "/academy/courses" },
};

export default async function CataloguePage({
  searchParams,
}: {
  searchParams: Promise<{ payment?: string }>;
}) {
  const { payment } = await searchParams;
  const courses = await getPublishedCourses();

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

  return (
    <>
      <section className="bg-brand-gradient text-white">
        <div className="mx-auto max-w-[1100px] px-6 py-16 lg:px-10 lg:py-20">
          <nav aria-label="Breadcrumb" className="mb-6 text-[12.5px] font-semibold text-white/70">
            <Link href="/" className="hover:text-white">Home</Link>
            <span className="mx-2" aria-hidden="true">/</span>
            <Link href="/academy" className="hover:text-white">Academy</Link>
            <span className="mx-2" aria-hidden="true">/</span>
            <span className="text-white">Catalogue</span>
          </nav>
          <h1 className="mb-4 max-w-[760px] text-[clamp(32px,4.6vw,54px)] leading-[1.04]">
            The skills employers notice. One course at a time.
          </h1>
          <p className="max-w-[640px] text-[17px] leading-[1.65] text-white/90">
            Technical skills get you the interview. These are the ones that get you the job and
            keep you promoted. Pick what you need, pay online, start today.
          </p>
          <p className="mt-6 inline-block rounded-full bg-white px-5 py-2 text-[13px] font-extrabold text-brand-purple">
            Buy {BUNDLE_BUY}, get {BUNDLE_FREE} free
          </p>
        </div>
      </section>

      <section className="bg-brand-lavender py-16 lg:py-20">
        <div className="mx-auto max-w-[1240px] px-6 lg:px-10">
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

          <div className="mt-16 grid gap-5 rounded-[20px] bg-white p-8 md:grid-cols-3">
            {[
              ["Pay online", "Secure Stripe checkout. Your tax invoice is emailed straight away."],
              ["Start instantly", "You get a sign-in link by email. No password to remember."],
              ["Finish with proof", "Complete the quiz and download your certificate."],
            ].map(([t, d]) => (
              <div key={t}>
                <h2 className="mb-1.5 text-[18px] text-[var(--color-ink)]">{t}</h2>
                <p className="text-[14px] leading-relaxed text-brand-sub">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
