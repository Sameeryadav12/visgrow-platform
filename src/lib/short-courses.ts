import { getPayload } from "payload";
import config from "@payload-config";
import type { ShortCourse, Student } from "@/payload-types";
import { priceToCents } from "@/lib/stripe";

/**
 * Reads for the short-courses feature.
 *
 * Every function fails quietly: a database hiccup must make the courses
 * section disappear, never take down the Academy page it sits on.
 */

/** Published courses, in the order Mustafa set. */
export async function getPublishedCourses(): Promise<ShortCourse[]> {
  try {
    const payload = await getPayload({ config });
    const res = await payload.find({
      collection: "short-courses",
      where: { published: { equals: true } },
      sort: "order",
      limit: 100,
      depth: 0,
    });
    return res.docs;
  } catch {
    return [];
  }
}

export async function getPublishedCourse(
  slug: string,
): Promise<ShortCourse | null> {
  if (!slug) return null;
  try {
    const payload = await getPayload({ config });
    const res = await payload.find({
      collection: "short-courses",
      where: { and: [{ slug: { equals: slug } }, { published: { equals: true } }] },
      limit: 1,
      depth: 1, // so uploaded resource files carry their URL
    });
    return res.docs[0] ?? null;
  } catch {
    return null;
  }
}

/**
 * Can this course be bought right now?
 *
 * A course with no video yet shows "Coming soon" instead of a Buy button, so
 * nobody pays for something that isn't there. Mustafa can override this per
 * course in the admin.
 */
export function courseIsReady(course: ShortCourse): boolean {
  if (course.isFree) return true;
  if (course.sellBeforeReady) return true;
  return (course.lessons ?? []).some((l) => Boolean(l.youtubeId));
}

/** The price in cents, or null when the course can't be sold. */
export function courseCents(course: ShortCourse): number | null {
  if (course.isFree) return null;
  return priceToCents(course.price);
}

/** The ids of the short courses a student has. */
export function studentCourseIds(student: Student): (number | string)[] {
  return (student.courses ?? []).map((c) => (typeof c === "object" ? c.id : c));
}

/**
 * Does this student have this course?
 *
 * Signed in is not the same as having paid. Someone who bought one course must
 * not be able to open another by typing its address.
 */
export function hasCourse(student: Student, course: ShortCourse): boolean {
  if (student.status === "revoked") return false;
  if (student.unlockEverything) return true;
  return studentCourseIds(student).some((id) => String(id) === String(course.id));
}

/** The courses a student has, only the published ones. */
export async function getStudentCourses(student: Student): Promise<ShortCourse[]> {
  const ids = studentCourseIds(student);
  if (!ids.length && !student.unlockEverything) return [];
  try {
    const payload = await getPayload({ config });
    const res = await payload.find({
      collection: "short-courses",
      where: student.unlockEverything
        ? { published: { equals: true } }
        : { and: [{ id: { in: ids } }, { published: { equals: true } }] },
      sort: "order",
      limit: 100,
      depth: 0,
    });
    return res.docs;
  } catch {
    return [];
  }
}

export { priceToCents };
