import { NextResponse } from "next/server";
import { getPayload } from "payload";
import config from "@payload-config";
import { getCurrentStudent } from "@/lib/lms-auth";
import { getPublishedCourse, hasCourse } from "@/lib/short-courses";
import { getProgress, quizKey } from "@/lib/progress";
import { markQuiz, usableQuestions } from "@/lib/quiz";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Marks a lesson quiz.
 *
 * Marking happens here, on the server. The page never receives which answer
 * is right, so the quiz can't be passed by reading the page source.
 */
export async function POST(request: Request) {
  const student = await getCurrentStudent();
  if (!student) {
    return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  }

  let courseSlug = "";
  let number = 0;
  let answers: unknown = [];
  try {
    const body = await request.json();
    courseSlug = String(body.courseSlug ?? "");
    number = Number(body.number);
    answers = body.answers;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const course = await getPublishedCourse(courseSlug);
  if (!course || !hasCourse(student, course)) {
    return NextResponse.json({ error: "Not your course." }, { status: 403 });
  }
  const lesson = (course.lessons ?? [])[number - 1];
  if (!lesson || usableQuestions(lesson).length === 0) {
    return NextResponse.json({ error: "No quiz here." }, { status: 404 });
  }

  const outcome = markQuiz(lesson, answers);

  if (outcome.passed) {
    try {
      const progress = getProgress(student);
      const key = quizKey(course.slug ?? courseSlug);
      const set = new Set(progress[key] ?? []);
      set.add(number);
      progress[key] = [...set].sort((a, b) => a - b);
      const payload = await getPayload({ config });
      await payload.update({
        collection: "students",
        id: student.id,
        data: { learningProgress: progress },
      });
    } catch (err) {
      console.error("[visgrow:lms] quiz save failed:", err);
      return NextResponse.json({ error: "Couldn't save that." }, { status: 500 });
    }
  }

  return NextResponse.json({
    score: outcome.score,
    total: outcome.total,
    passed: outcome.passed,
    results: outcome.results,
  });
}
