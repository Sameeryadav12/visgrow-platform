import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BuyButton from "@/components/BuyButton";
import FreeCourseForm from "@/components/FreeCourseForm";
import { courseIsReady, getPublishedCourse } from "@/lib/short-courses";
import { BUNDLE_BUY, BUNDLE_FREE } from "@/lib/bundle";

export const revalidate = 60;

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const course = await getPublishedCourse((await params).slug);
  if (!course) return { title: "Course not found | Visgrow Academy" };
  return {
    title: `${course.title} | Visgrow Academy`,
    description: course.tagline || course.description.slice(0, 155),
    alternates: { canonical: `/academy/courses/${course.slug}` },
  };
}

const DEFAULT_STEPS = [
  { title: "Pay securely online", text: "Your tax invoice is emailed straight away." },
  { title: "Open your portal", text: "We email a sign-in link. No password to remember." },
  { title: "Learn, practise, get certified", text: "Watch, do the task, pass the quiz and download your certificate." },
];

export default async function CoursePage({ params }: Params) {
  const course = await getPublishedCourse((await params).slug);
  if (!course) notFound();

  const price = (course.price ?? "").trim();
  const ready = courseIsReady(course);
  const outcomes = (course.outcomes ?? []).map((o) => o.item).filter(Boolean);
  const benefits = (course.benefits ?? []).map((o) => o.item).filter(Boolean);
  const consequences = (course.consequences ?? []).map((o) => o.item).filter(Boolean);
  const steps = (course.howItWorks ?? []).filter((s) => s.title).length
    ? (course.howItWorks ?? []).filter((s) => s.title)
    : DEFAULT_STEPS;
  const lessons = course.lessons ?? [];
  const hasQuiz = lessons.some((l) => (l.quiz ?? []).length > 0);

  return (
    <>
      <section className="bg-brand-gradient text-white">
        <div className="mx-auto max-w-[1100px] px-6 py-16 lg:px-10 lg:py-20">
          <nav aria-label="Breadcrumb" className="mb-6 text-[12.5px] font-semibold text-white/70">
            <Link href="/" className="hover:text-white">Home</Link>
            <span className="mx-2" aria-hidden="true">/</span>
            <Link href="/catalogue" className="hover:text-white">Short Courses</Link>
            <span className="mx-2" aria-hidden="true">/</span>
            <span className="text-white">{course.title}</span>
          </nav>
          <span className="mb-5 inline-block rounded-full bg-white px-4 py-1.5 text-[12px] font-extrabold uppercase tracking-[1.5px] text-brand-purple">
            {course.isFree ? "Free course" : "Short course"}
          </span>
          <h1 className="mb-4 max-w-[760px] text-[clamp(30px,4.6vw,52px)] leading-[1.05]">{course.title}</h1>
          {course.tagline && (
            <p className="max-w-[640px] text-[17px] leading-[1.6] text-white/90">{course.tagline}</p>
          )}
          <p className="mt-5 text-[13.5px] font-semibold text-white/80">
            {[
              course.duration,
              lessons.length ? `${lessons.length} lesson${lessons.length === 1 ? "" : "s"}` : "",
              hasQuiz ? "Quiz included" : "",
              course.certificate !== false ? "Certificate" : "",
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
      </section>

      <section className="bg-white py-16 lg:py-20">
        <div className="mx-auto grid max-w-[1100px] gap-12 px-6 lg:grid-cols-[1.3fr_0.9fr] lg:px-10">
          <div>
            {/* 1 · pain */}
            {course.painPoint && (
              <div className="mb-12">
                <h2 className="mb-4 text-[26px] text-[var(--color-ink)]">Sound familiar?</h2>
                <p className="whitespace-pre-line text-[16.5px] leading-[1.8] text-brand-sub">{course.painPoint}</p>
              </div>
            )}

            {/* 2 · why it matters */}
            {course.whyItMatters && (
              <div className="mb-12">
                <h2 className="mb-4 text-[26px] text-[var(--color-ink)]">Why this matters</h2>
                <p className="whitespace-pre-line text-[16px] leading-[1.8] text-brand-sub">{course.whyItMatters}</p>
              </div>
            )}

            <div className="mb-12">
              <h2 className="mb-4 text-[26px] text-[var(--color-ink)]">About this course</h2>
              <p className="whitespace-pre-line text-[16px] leading-[1.8] text-brand-sub">{course.description}</p>
            </div>

            {/* 3 · benefits */}
            {(benefits.length > 0 || outcomes.length > 0) && (
              <div className="mb-12">
                <h2 className="mb-4 text-[26px] text-[var(--color-ink)]">What you&apos;ll walk away with</h2>
                <ul className="flex flex-col gap-3">
                  {[...benefits, ...outcomes].map((o) => (
                    <li key={o} className="flex gap-3 text-[15.5px] leading-snug text-[var(--color-ink)]">
                      <span className="font-black text-[#1cae6f]" aria-hidden="true">✓</span>
                      {o}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* 4 · consequences */}
            {consequences.length > 0 && (
              <div className="mb-12 rounded-[18px] border-l-4 border-brand-pink bg-[#fff5f7] p-7">
                <h2 className="mb-4 text-[24px] text-[var(--color-ink)]">What it costs you to ignore this</h2>
                <ul className="flex flex-col gap-3">
                  {consequences.map((o) => (
                    <li key={o} className="flex gap-3 text-[15px] leading-snug text-[var(--color-ink)]">
                      <span className="font-black text-brand-pink" aria-hidden="true">✕</span>
                      {o}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* 5 · results */}
            {course.results && (
              <div className="mb-12 rounded-[18px] bg-brand-lavender p-7">
                <h2 className="mb-3 text-[24px] text-[var(--color-ink)]">What changes</h2>
                <p className="whitespace-pre-line text-[15.5px] leading-[1.75] text-brand-sub">{course.results}</p>
              </div>
            )}

            {/* 6 · how it works */}
            <div className="mb-12">
              <h2 className="mb-5 text-[26px] text-[var(--color-ink)]">How it works</h2>
              <ol className="flex flex-col gap-4">
                {steps.map((s, i) => (
                  <li key={s.title} className="flex gap-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-gradient text-[14px] font-extrabold text-white">
                      {i + 1}
                    </span>
                    <span>
                      <span className="block text-[16px] font-extrabold text-[var(--color-ink)]">{s.title}</span>
                      {s.text && <span className="text-[14.5px] leading-relaxed text-brand-sub">{s.text}</span>}
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            {lessons.length > 0 && (
              <div>
                <h2 className="mb-4 text-[24px] text-[var(--color-ink)]">Inside the course</h2>
                <ol className="flex flex-col gap-2.5">
                  {lessons.map((l, i) => (
                    <li
                      key={l.id ?? i}
                      className="flex gap-3 rounded-[12px] bg-brand-lavender px-4 py-3.5 text-[14.5px] text-[var(--color-ink)]"
                    >
                      <span className="font-extrabold text-brand-purple">{i + 1}.</span>
                      {l.title}
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>

          <aside className="self-start rounded-[20px] border-2 border-brand-purple bg-brand-lavender p-7 lg:sticky lg:top-28">
            <p className="mb-1 text-[12px] font-extrabold uppercase tracking-[1.5px] text-brand-pink">
              {course.isFree ? "Free" : "Price"}
            </p>
            <p
              className="mb-5 text-[38px] leading-none text-brand-purple"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              {course.isFree ? "$0" : price || "Contact us"}
            </p>

            {course.isFree ? (
              <FreeCourseForm courseSlug={course.slug ?? ""} />
            ) : !ready ? (
              <div className="rounded-[10px] bg-[#fff4e5] p-4 text-center text-[13.5px] font-semibold leading-relaxed text-[#a15c00]">
                Coming soon. We&apos;re finishing the lessons now.
                <Link href={`/contact?course=${encodeURIComponent(course.title)}`} className="mt-2 block underline underline-offset-2">
                  Tell me when it&apos;s ready
                </Link>
              </div>
            ) : price ? (
              <>
                <BuyButton courseSlug={course.slug ?? ""} label="Buy this course" />
                <p className="mt-4 rounded-[10px] bg-white p-3.5 text-center text-[12.5px] font-semibold leading-relaxed text-brand-sub">
                  Buy {BUNDLE_BUY} courses, get {BUNDLE_FREE} free.{" "}
                  <Link href="/catalogue#skills" className="font-extrabold text-brand-purple underline underline-offset-2">
                    Build your bundle
                  </Link>
                </p>
              </>
            ) : (
              <Link
                href="/contact"
                className="block rounded-[10px] bg-brand-gradient py-3.5 text-center text-[14.5px] font-extrabold text-white"
              >
                Ask about this course
              </Link>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}
