import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentStudent } from "@/lib/lms-auth";
import { getPublishedCourse, hasCourse } from "@/lib/short-courses";
import { doneIn, courseKey, finishedKey, getProgress } from "@/lib/progress";
import ProgressBar from "@/components/ProgressBar";

export const metadata: Metadata = {
  title: "My course | Visgrow",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function MyCoursePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const student = await getCurrentStudent();
  if (!student) redirect("/sign-in");

  const course = await getPublishedCourse((await params).slug);
  if (!course) notFound();
  // Signed in is not the same as owning this course.
  if (!hasCourse(student, course)) redirect("/my-courses");

  const lessons = course.lessons ?? [];
  // One lesson: skip the list and open it, so video, task, resources and quiz
  // are all in one place.
  if (lessons.length === 1) redirect(`/my-courses/${course.slug}/1`);
  const doneSet = doneIn(student, courseKey(course.slug ?? ""));
  const finishedAt = getProgress(student)[finishedKey(course.slug ?? "")]?.[0];
  const doneCount = lessons.filter((_, i) => doneSet.has(i + 1)).length;

  return (
    <>
      <section className="bg-brand-gradient py-12 text-white lg:py-16">
        <div className="mx-auto max-w-[1000px] px-6 lg:px-10">
          <Link
            href="/my-courses"
            className="mb-5 inline-block text-[13px] font-semibold text-white/80 transition-colors hover:text-white"
          >
            ← All my courses
          </Link>
          <h1 className="text-[clamp(28px,3.8vw,44px)] leading-[1.05]">{course.title}</h1>
          {course.tagline && (
            <p className="mt-3 max-w-[620px] text-[15.5px] leading-[1.65] text-white/90">{course.tagline}</p>
          )}
          {lessons.length > 0 && (
            <div className="mt-7 max-w-[520px]">
              <ProgressBar done={doneCount} total={lessons.length} label="Your progress" onDark />
            </div>
          )}
        </div>
      </section>

      <section className="bg-brand-lavender pb-20 pt-8">
        <div className="mx-auto max-w-[1000px] px-6 lg:px-10">
          {finishedAt && course.certificate !== false && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-[16px] border-2 border-brand-purple bg-white p-6">
              <p className="text-[16px] font-extrabold text-[var(--color-ink)]">
                🎓 You&apos;ve finished this course.
              </p>
              <Link
                href={`/my-courses/${course.slug}/certificate`}
                className="rounded-full bg-brand-gradient px-6 py-3 text-[14px] font-extrabold text-white"
              >
                View my certificate →
              </Link>
            </div>
          )}
          {lessons.length === 0 ? (
            <p className="rounded-[16px] bg-white p-8 text-center text-[15px] text-brand-sub">
              The lessons are being added. We&apos;ll email you when they&apos;re ready.
            </p>
          ) : (
            <ol className="flex flex-col gap-3">
              {lessons.map((l, i) => (
                <li key={l.id ?? i}>
                  <Link
                    href={`/my-courses/${course.slug}/${i + 1}`}
                    className="flex items-center gap-4 rounded-[16px] border-2 border-[var(--color-line)] bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-brand-purple"
                  >
                    <span
                      aria-hidden="true"
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] text-[15px] font-extrabold ${doneSet.has(i + 1) ? "bg-[#1cae6f] text-white" : "bg-brand-lavender text-brand-purple"}`}
                    >
                      {doneSet.has(i + 1) ? "✓" : i + 1}
                    </span>
                    <span className="flex flex-1 flex-col">
                      <span className="text-[15.5px] font-extrabold text-[var(--color-ink)]">{l.title}</span>
                      {(l.summary || l.durationMinutes) && (
                        <span className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-brand-sub">
                          {l.summary ?? `About ${l.durationMinutes} minutes`}
                        </span>
                      )}
                    </span>
                    <span aria-hidden="true" className="shrink-0 text-[16px] font-bold text-brand-purple">→</span>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </div>
      </section>
    </>
  );
}
