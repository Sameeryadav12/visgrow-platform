import { NextResponse } from "next/server";
import { getPayload } from "payload";
import config from "@payload-config";
import {
  getCurrentStudent,
  getStudentProgramSlugs,
  hasAcademyAccess,
} from "@/lib/lms-auth";
import { getPublishedCourse, hasCourse } from "@/lib/short-courses";
import { academyKey, courseKey, getProgress, quizKey, finishedKey } from "@/lib/progress";
import { usableQuestions } from "@/lib/quiz";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Ticks an Academy module or a short-course lesson done, or undoes it. */
export async function POST(request: Request) {
  const student = await getCurrentStudent();
  if (!student) {
    return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  }

  let area = "";
  let courseSlug = "";
  let number = 0;
  let done = true;
  try {
    const body = await request.json();
    area = String(body.area ?? "");
    courseSlug = String(body.courseSlug ?? "");
    number = Number(body.number);
    done = body.done !== false;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (!Number.isInteger(number) || number < 1 || number > 500) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Same access rules as the pages. The UI is not access control.
  let key = "";
  let courseDoc: Awaited<ReturnType<typeof getPublishedCourse>> = null;
  if (area === "academy") {
    const slugs = await getStudentProgramSlugs(student);
    if (!hasAcademyAccess(student, slugs)) {
      return NextResponse.json({ error: "Not your program." }, { status: 403 });
    }
    key = academyKey;
  } else if (area === "course") {
    const course = await getPublishedCourse(courseSlug);
    if (!course || !hasCourse(student, course)) {
      return NextResponse.json({ error: "Not your course." }, { status: 403 });
    }
    if (number > (course.lessons?.length ?? 0)) {
      return NextResponse.json({ error: "No such lesson." }, { status: 404 });
    }
    courseDoc = course;
    key = courseKey(course.slug ?? courseSlug);
  } else {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const progress = getProgress(student);

  // A lesson with a quiz can only be finished once the quiz has been passed.
  // The pass is recorded by the quiz endpoint, never by the browser.
  if (done && courseDoc) {
    const lesson = (courseDoc.lessons ?? [])[number - 1];
    if (lesson && usableQuestions(lesson).length > 0) {
      const passed = new Set(progress[quizKey(courseDoc.slug ?? courseSlug)] ?? []);
      if (!passed.has(number)) {
        return NextResponse.json({ error: "Pass the quiz first." }, { status: 409 });
      }
    }
  }

  const set = new Set(progress[key] ?? []);
  if (done) set.add(number);
  else set.delete(number);
  progress[key] = [...set].sort((a, b) => a - b);

  // Record the day they finished the whole course, once, for the certificate.
  if (courseDoc) {
    const fk = finishedKey(courseDoc.slug ?? courseSlug);
    const all = (courseDoc.lessons ?? []).length;
    const complete = all > 0 && Array.from({ length: all }, (_, i) => i + 1).every((n) => set.has(n));
    if (complete && !(progress[fk] ?? []).length) {
      progress[fk] = [Math.floor(Date.now() / 1000)];
    } else if (!complete) {
      delete progress[fk];
    }
  }

  try {
    const payload = await getPayload({ config });
    await payload.update({
      collection: "students",
      id: student.id,
      data: { learningProgress: progress, lastSeen: new Date().toISOString() },
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[visgrow:lms] learning progress failed:", err);
    return NextResponse.json({ error: "Couldn't save that." }, { status: 500 });
  }
}
