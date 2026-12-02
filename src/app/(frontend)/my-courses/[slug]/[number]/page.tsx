import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentStudent } from "@/lib/lms-auth";
import { getPublishedCourse, hasCourse } from "@/lib/short-courses";
import { getSiteSettings } from "@/lib/cms";
import { doneIn, courseKey, quizKey, finishedKey, getProgress } from "@/lib/progress";
import { usableQuestions, QUIZ_PASS } from "@/lib/quiz";
import LessonQuiz from "@/components/LessonQuiz";
import LearnComplete from "@/components/LearnComplete";

export const metadata: Metadata = {
  title: "My course | Visgrow",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function CourseLessonPage({
  params,
}: {
  params: Promise<{ slug: string; number: string }>;
}) {
  const student = await getCurrentStudent();
  if (!student) redirect("/sign-in");

  const { slug, number } = await params;
  const course = await getPublishedCourse(slug);
  if (!course) notFound();
  if (!hasCourse(student, course)) redirect("/my-courses");

  const n = Number(number);
  const lessons = course.lessons ?? [];
  if (!Number.isInteger(n) || n < 1 || n > lessons.length) notFound();
  const lesson = lessons[n - 1];

  const settings = await getSiteSettings();
  const noVideoTitle =
    (settings?.lessonNoVideoTitle ?? "").trim() || "This lesson's video is being added";
  const noVideoBody =
    (settings?.lessonNoVideoBody ?? "").trim() ||
    "It will appear here as soon as it's ready. In the meantime, the task below is a good place to start.";
  const resources = lesson.resources ?? [];
  const questions = usableQuestions(lesson);
  const quizPassed = doneIn(student, quizKey(course.slug ?? slug)).has(n);
  const finishedAt = getProgress(student)[finishedKey(course.slug ?? slug)]?.[0];
  const isLast = n === lessons.length;

  return (
    <article className="bg-brand-lavender pb-20">
      <header className="bg-brand-gradient py-10 text-white lg:py-12">
        <div className="mx-auto max-w-[860px] px-6 lg:px-10">
          <Link
            href={`/my-courses/${course.slug}`}
            className="mb-5 inline-block text-[13px] font-semibold text-white/80 transition-colors hover:text-white"
          >
            ← {course.title}
          </Link>
          <p className="mb-2 text-[12.5px] font-extrabold uppercase tracking-[2px] text-white/80">
            Lesson {n} of {lessons.length}
            {lesson.durationMinutes ? ` · about ${lesson.durationMinutes} min` : ""}
          </p>
          <h1 className="text-[clamp(26px,3.6vw,40px)] leading-[1.08]">{lesson.title}</h1>
        </div>
      </header>

      <div className="mx-auto max-w-[860px] px-6 lg:px-10">
        <div className="mt-8">
          {lesson.youtubeId ? (
            <div className="aspect-video w-full overflow-hidden rounded-[18px] bg-[#241a33]">
              <iframe
                className="h-full w-full"
                src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(lesson.youtubeId)}?rel=0&modestbranding=1`}
                title={`${course.title}: ${lesson.title}`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-[18px] border-2 border-dashed border-brand-purple/40 bg-white p-8 text-center">
              <span className="text-[30px]" aria-hidden="true">🎧</span>
              <p className="text-[15.5px] font-extrabold text-[var(--color-ink)]">{noVideoTitle}</p>
              <p className="max-w-[420px] text-[13.5px] leading-relaxed text-brand-sub">{noVideoBody}</p>
            </div>
          )}
        </div>

        {lesson.summary && (
          <section className="mt-9 rounded-[18px] bg-white p-7 lg:p-8">
            <h2 className="mb-3 text-[22px] text-[var(--color-ink)]">What this lesson covers</h2>
            <p className="whitespace-pre-wrap text-[15px] leading-[1.7] text-brand-sub">{lesson.summary}</p>
          </section>
        )}

        {lesson.task && (
          <section className="mt-6 rounded-[18px] bg-white p-7 lg:p-8">
            <h2 className="mb-3 text-[22px] text-[var(--color-ink)]">Your task</h2>
            <p className="whitespace-pre-wrap text-[15px] leading-[1.7] text-brand-sub">{lesson.task}</p>
          </section>
        )}

        {resources.length > 0 && (
          <section className="mt-6 rounded-[18px] bg-white p-7 lg:p-8">
            <h2 className="mb-4 text-[20px] text-[var(--color-ink)]">Downloads &amp; links</h2>
            <ul className="flex flex-col gap-2.5">
              {resources.map((r, i) => (
                <li key={r.id ?? i}>
                  <a
                    href={r.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 rounded-[10px] border-[1.5px] border-[var(--color-line)] px-4 py-3.5 text-[14px] font-semibold text-[var(--color-ink)] transition-colors hover:border-brand-purple hover:text-brand-purple"
                  >
                    <span aria-hidden="true">📎</span>
                    {r.title}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        {questions.length > 0 && (
          <LessonQuiz
            courseSlug={course.slug ?? slug}
            number={n}
            questions={questions.map((q) => ({
              question: q.question,
              options: (q.options ?? []).map((o) => o.text),
            }))}
            alreadyPassed={quizPassed}
            passPercent={Math.round(QUIZ_PASS * 100)}
          />
        )}

        <LearnComplete
          locked={questions.length > 0 && !quizPassed}
          area="course"
          courseSlug={course.slug ?? slug}
          number={n}
          noun="Lesson"
          initiallyDone={doneIn(student, courseKey(course.slug ?? slug)).has(n)}
          nextHref={n < lessons.length ? `/my-courses/${course.slug}/${n + 1}` : "/my-courses"}
          nextLabel={n < lessons.length ? "Next lesson" : "Back to my courses"}
        />

        {isLast && finishedAt && course.certificate !== false && (
          <section className="mt-6 rounded-[18px] border-2 border-brand-purple bg-white p-7 text-center lg:p-8">
            <p className="mb-1 text-[28px]" aria-hidden="true">🎓</p>
            <h2 className="mb-2 text-[22px] text-[var(--color-ink)]">You&apos;ve finished the course.</h2>
            <p className="mb-5 text-[14.5px] text-brand-sub">Your certificate is ready.</p>
            <Link
              href={`/my-courses/${course.slug}/certificate`}
              className="inline-block rounded-full bg-brand-gradient px-8 py-3.5 text-[15px] font-extrabold text-white"
            >
              View my certificate →
            </Link>
          </section>
        )}

        <div className="mt-10 flex justify-between gap-4 text-[14px] font-bold">
          {n > 1 ? (
            <Link href={`/my-courses/${course.slug}/${n - 1}`} className="text-brand-purple hover:underline">
              ← Previous lesson
            </Link>
          ) : (
            <span />
          )}
          {n < lessons.length ? (
            <Link href={`/my-courses/${course.slug}/${n + 1}`} className="text-brand-purple hover:underline">
              Next lesson →
            </Link>
          ) : (
            <Link href="/my-courses" className="text-brand-purple hover:underline">
              Back to my courses
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
