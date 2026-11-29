import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BuyButton from "@/components/BuyButton";
import FreeCourseForm from "@/components/FreeCourseForm";
import { getPublishedCourse } from "@/lib/short-courses";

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

export default async function CoursePage({ params }: Params) {
  const course = await getPublishedCourse((await params).slug);
  if (!course) notFound();

  const price = (course.price ?? "").trim();
  const outcomes = (course.outcomes ?? []).map((o) => o.item).filter(Boolean);
  const lessons = course.lessons ?? [];

  return (
    <>
      <section className="bg-brand-gradient text-white">
        <div className="mx-auto max-w-[900px] px-6 py-16 lg:px-10 lg:py-20">
          <nav aria-label="Breadcrumb" className="mb-6 text-[12.5px] font-semibold text-white/70">
            <Link href="/" className="hover:text-white">Home</Link>
            <span className="mx-2" aria-hidden="true">/</span>
            <Link href="/academy" className="hover:text-white">Academy</Link>
            <span className="mx-2" aria-hidden="true">/</span>
            <span className="text-white">{course.title}</span>
          </nav>
          <span className="mb-5 inline-block rounded-full bg-white px-4 py-1.5 text-[12px] font-extrabold uppercase tracking-[1.5px] text-brand-purple">
            {course.isFree ? "Free course" : "Short course"}
          </span>
          <h1 className="mb-4 text-[clamp(30px,4.6vw,52px)] leading-[1.05]">{course.title}</h1>
          {course.tagline && (
            <p className="max-w-[640px] text-[17px] leading-[1.6] text-white/90">{course.tagline}</p>
          )}
          <p className="mt-5 text-[13.5px] font-semibold text-white/80">
            {[course.duration, lessons.length ? `${lessons.length} lesson${lessons.length === 1 ? "" : "s"}` : ""]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
      </section>

      <section className="bg-white py-16 lg:py-20">
        <div className="mx-auto grid max-w-[1100px] gap-12 px-6 lg:grid-cols-[1.3fr_0.9fr] lg:px-10">
          <div>
            <h2 className="mb-4 text-[26px] text-[var(--color-ink)]">About this course</h2>
            <p className="mb-10 whitespace-pre-line text-[16px] leading-[1.8] text-brand-sub">
              {course.description}
            </p>

            {outcomes.length > 0 && (
              <>
                <h2 className="mb-4 text-[24px] text-[var(--color-ink)]">What you&apos;ll get</h2>
                <ul className="mb-10 flex flex-col gap-3">
                  {outcomes.map((o) => (
                    <li key={o} className="flex gap-3 text-[15px] leading-snug text-[var(--color-ink)]">
                      <span className="font-black text-[#1cae6f]" aria-hidden="true">✓</span>
                      {o}
                    </li>
                  ))}
                </ul>
              </>
            )}

            {lessons.length > 0 && (
              <>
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
              </>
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
            ) : price ? (
              <>
                <BuyButton courseSlug={course.slug ?? ""} label="Buy this course" />
                <p className="mt-3 text-center text-[12px] text-brand-sub">
                  You get access straight after paying. See our{" "}
                  <Link href="/refund-policy" className="underline underline-offset-2">Refund Policy</Link>.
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
