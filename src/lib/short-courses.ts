import { getPayload } from "payload";
import config from "@payload-config";
import type { ShortCourse, Student } from "@/payload-types";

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
      depth: 0,
    });
    return res.docs[0] ?? null;
  } catch {
    return null;
  }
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

/** "$199" -> 19900. Same rules as program prices. */
export { priceToCents } from "@/lib/stripe";
