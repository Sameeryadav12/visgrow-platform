import { NextResponse } from "next/server";
import { getPayload } from "payload";
import config from "@payload-config";
import { newLoginToken, loginTokenExpiry } from "@/lib/lms-auth";
import { sendSignInLink } from "@/lib/email";
import { callerKey, rateLimit } from "@/lib/rate-limit";
import { getPublishedCourse, studentCourseIds } from "@/lib/short-courses";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Sign up to a FREE short course.
 *
 * Gives the person the course and emails them a sign-in link. Paid courses
 * never come through here: access to those is only ever granted by the signed
 * Stripe webhook, so this refuses anything that has a price.
 */
export async function POST(request: Request) {
  // Anyone can call this, and it sends an email, so it is rate limited the
  // same way the sign-in form is.
  const limit = rateLimit(callerKey(request, "course-enrol"), {
    max: 5,
    windowMs: 15 * 60_000,
  });
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many attempts. Wait a few minutes and try again." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  let courseSlug = "";
  let name = "";
  let email = "";
  try {
    const body = await request.json();
    courseSlug = String(body.courseSlug ?? "").trim();
    name = String(body.name ?? "").trim().slice(0, 120);
    email = String(body.email ?? "").trim().toLowerCase();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (!name) {
    return NextResponse.json({ error: "Enter your name." }, { status: 422 });
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "That email doesn't look right." }, { status: 422 });
  }

  try {
    const course = await getPublishedCourse(courseSlug);
    if (!course) {
      return NextResponse.json({ error: "We couldn't find that course." }, { status: 404 });
    }
    // The guard that matters: a paid course can never be taken for free here.
    if (!course.isFree) {
      return NextResponse.json(
        { error: "This course isn't free. Please use the buy button." },
        { status: 409 },
      );
    }

    const payload = await getPayload({ config });
    const found = await payload.find({
      collection: "students",
      where: { email: { equals: email } },
      limit: 1,
      depth: 0,
    });
    const existing = found.docs[0];

    if (existing?.status === "revoked") {
      // Same answer as success, so this can't be used to find out who is on
      // the list.
      return NextResponse.json({ ok: true });
    }

    const token = newLoginToken();
    let studentName = name;

    if (!existing) {
      await payload.create({
        collection: "students",
        data: {
          name,
          email,
          status: "active",
          programs: [],
          courses: [course.id],
          // No Accelerator clock: this person only has a short course.
          startDate: null,
          // We send our own sign-in email below, so skip the generic welcome.
          sendWelcome: false,
          loginToken: token,
          loginTokenExpires: loginTokenExpiry(),
          notes: `Signed up for the free course "${course.title}".`,
        },
      });
    } else {
      studentName = existing.name;
      const owned = studentCourseIds(existing);
      const hasIt = owned.some((id) => String(id) === String(course.id));
      await payload.update({
        collection: "students",
        id: existing.id,
        data: {
          ...(hasIt ? {} : { courses: [...owned.map(Number), course.id] }),
          loginToken: token,
          loginTokenExpires: loginTokenExpiry(),
        },
      });
    }

    await sendSignInLink({ name: studentName, email, token });
  } catch (err) {
    console.error("[visgrow:courses] free sign-up failed:", err);
    return NextResponse.json(
      { error: "We couldn't sign you up just now. Please try again, or call us." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true });
}
