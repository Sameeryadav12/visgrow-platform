import { NextResponse } from "next/server";
import { getPayload } from "payload";
import config from "@payload-config";
import {
  getCurrentStudent,
  getStudentProgramSlugs,
  hasAcademyAccess,
} from "@/lib/lms-auth";
import { getPublishedCourse, hasCourse } from "@/lib/short-courses";
import { academyKey, courseKey, getProgress } from "@/lib/progress";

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
    key = courseKey(course.slug ?? courseSlug);
  } else {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const progress = getProgress(student);
  const set = new Set(progress[key] ?? []);
  if (done) set.add(number);
  else set.delete(number);
  progress[key] = [...set].sort((a, b) => a - b);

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
