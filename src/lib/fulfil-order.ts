import { getPayload } from "payload";
import config from "@payload-config";
import type Stripe from "stripe";
import { stripe, formatAud } from "@/lib/stripe";
import { getSiteUrl } from "@/lib/site-url";
import { sendOrderConfirmation, sendAdminPurchaseAlert } from "@/lib/email";
import { getReadyDayCount } from "@/lib/cms";
import { newLoginToken, loginTokenExpiry } from "@/lib/lms-auth";
import type { Student } from "@/payload-types";

const SITE = getSiteUrl();

/**
 * Turns a paid Stripe Checkout session into a real order: a customer record,
 * their access, a payment record, an order email for them and an alert for the
 * team.
 *
 * Two things call this, and both are safe to run for the same payment:
 *
 *  1. The signed Stripe webhook (the normal route).
 *  2. The thank-you page the customer lands on. The page checks the session
 *     with Stripe using our secret key, so it can't be faked by typing a URL.
 *     It exists as a safety net: if the webhook is ever missing, misconfigured
 *     or slow, a purchase is still recorded the moment the customer returns.
 *
 * The payment record is created FIRST and acts as the lock. Its Stripe session
 * id is unique, so if both callers arrive together exactly one wins and the
 * other returns quietly. If the winner then fails part-way, the lock is
 * released so Stripe's retry can finish the job.
 */
export async function fulfilCheckoutSession(
  session: Stripe.Checkout.Session,
): Promise<{ created: boolean }> {
  if (!stripe || session.payment_status !== "paid") return { created: false };

  const payload = await getPayload({ config });
  const sessionId = session.id;

  const seen = await payload.find({
    collection: "payments",
    where: { stripeSessionId: { equals: sessionId } },
    limit: 1,
    depth: 0,
  });
  if (seen.totalDocs > 0) return { created: false };

  const email = (session.customer_details?.email ?? session.customer_email ?? "").toLowerCase();
  const name = session.customer_details?.name ?? email.split("@")[0] ?? "Unknown";
  const phone = session.customer_details?.phone ?? "";
  const slug = session.metadata?.programSlug ?? "";
  const courseSlugs = [
    ...(session.metadata?.courseSlugs ?? "").split(","),
    session.metadata?.courseSlug ?? "",
  ]
    .map((c) => c.trim())
    .filter(Boolean);
  const programTitle = session.metadata?.programTitle ?? "Visgrow program";
  const amount = session.amount_total ?? 0;

  const asId = (v: string | number | undefined) =>
    typeof v === "number" ? v : v ? Number(v) : undefined;

  // ---- Claim the payment. Losing this race means someone else has it.
  let claimId: number | undefined;
  try {
    const claim = await payload.create({
      collection: "payments",
      data: {
        customerName: name,
        customerEmail: email,
        programName: programTitle,
        amountCents: amount,
        amountFormatted: formatAud(amount),
        currency: (session.currency ?? "aud").toUpperCase(),
        status: "paid",
        paidAt: new Date().toISOString(),
        stripeSessionId: sessionId,
        stripePaymentIntentId:
          typeof session.payment_intent === "string" ? session.payment_intent : undefined,
      },
    });
    claimId = asId(claim.id);
  } catch (err) {
    const again = await payload.find({
      collection: "payments",
      where: { stripeSessionId: { equals: sessionId } },
      limit: 1,
      depth: 0,
    });
    if (again.totalDocs > 0) return { created: false };
    throw err;
  }

  try {
    const courseFound = courseSlugs.length
      ? await payload.find({
          collection: "short-courses",
          where: { slug: { in: courseSlugs } },
          limit: 50,
          depth: 0,
        })
      : { docs: [] as { id: number; title?: string }[] };
    const boughtCourseIds = courseFound.docs.map((c) => asId(c.id)!).filter(Boolean);

    const [programs, enquiries, students] = await Promise.all([
      slug
        ? payload.find({
            collection: "programs",
            where: { slug: { equals: slug } },
            limit: 1,
            depth: 0,
          })
        : Promise.resolve({ docs: [] as { id: number | string }[] }),
      email
        ? payload.find({
            collection: "enquiries",
            where: { email: { equals: email } },
            sort: "-createdAt",
            limit: 1,
            depth: 0,
          })
        : Promise.resolve({ docs: [] as { id: number | string }[] }),
      email
        ? payload.find({
            collection: "students",
            where: { email: { equals: email } },
            limit: 1,
            depth: 0,
          })
        : Promise.resolve({ docs: [] as Student[] }),
    ]);

    const program = programs.docs[0];
    const enquiry = enquiries.docs[0];
    let studentId: number | undefined = asId(students.docs[0]?.id);
    const isAccelerator = slug === "14-day-accelerator" || /accelerator/i.test(programTitle);
    // The 14 days only start once there is a lesson to open. If someone pays
    // before that (the "Take payments now" option), the daily job starts their
    // clock the moment the first lesson is published, so they never lose days.
    const lessonsReady = isAccelerator ? (await getReadyDayCount()) > 0 : false;

    if (email) {
      const existing = students.docs[0];

      if (!existing) {
        const created = await payload.create({
          collection: "students",
          data: {
            name,
            email,
            // Only the Accelerator runs on a daily schedule.
            startDate: isAccelerator && lessonsReady ? new Date().toISOString() : null,
            status: "active",
            programs: program?.id ? [asId(program.id)!] : [],
            courses: boughtCourseIds,
            enquiry: asId(enquiry?.id),
            notes: "Signed up automatically after paying online.",
            // The order confirmation carries the sign-in button already.
            sendWelcome: false,
          },
        });
        studentId = asId(created.id);
      } else {
        // A returning customer: add to what they have, never replace it.
        const owned = (existing.programs ?? []).map((p) => (typeof p === "object" ? p.id : p));
        const newId = asId(program?.id);
        const patch: Record<string, unknown> = {};

        if (newId && !owned.includes(newId)) patch.programs = [...owned, newId];

        const ownedCourses = (existing.courses ?? []).map((c) => (typeof c === "object" ? c.id : c));
        const mergedCourses = [...new Set([...ownedCourses, ...boughtCourseIds])];
        if (mergedCourses.length !== ownedCourses.length) patch.courses = mergedCourses;

        if (isAccelerator && lessonsReady && !existing.startDate) patch.startDate = new Date().toISOString();
        if (existing.status === "revoked") patch.status = "active";

        if (Object.keys(patch).length) {
          await payload.update({ collection: "students", id: existing.id, data: patch });
        }
        studentId = asId(existing.id);
      }
    }

    // Fill in the links on the payment now that we know them.
    if (claimId) {
      await payload.update({
        collection: "payments",
        id: claimId,
        data: {
          program: asId(program?.id),
          enquiry: asId(enquiry?.id),
          student: studentId,
        },
      });
    }

    // Emails never fail the order: the payment is already safely recorded.
    const lines = courseFound.docs.length
      ? courseFound.docs.map((c) => c.title ?? "Short course")
      : [programTitle];

    if (email) {
      try {
        let signInUrl: string | undefined;
        if (studentId) {
          const token = newLoginToken();
          await payload.update({
            collection: "students",
            id: studentId,
            data: { loginToken: token, loginTokenExpires: loginTokenExpiry(24 * 60) },
          });
          signInUrl = `${SITE}/api/lms/verify?token=${token}`;
        }
        let invoiceUrl: string | null = null;
        if (typeof session.invoice === "string") {
          const inv = await stripe.invoices.retrieve(session.invoice);
          invoiceUrl = inv.hosted_invoice_url ?? null;
        }
        await sendOrderConfirmation({
          name,
          email,
          items: lines,
          amount: formatAud(amount),
          invoiceUrl,
          learnerPath: courseFound.docs.length ? "/my-courses" : "/portal",
          signInUrl,
        });
      } catch (err) {
        console.error("[visgrow:order] customer email failed:", err);
      }
    }

    try {
      await sendAdminPurchaseAlert({
        customerName: name,
        customerEmail: email,
        customerPhone: phone,
        items: lines,
        amount: formatAud(amount),
        kind: courseFound.docs.length ? "course" : isAccelerator ? "accelerator" : "program",
        paymentId: claimId,
        studentId,
      });
    } catch (err) {
      console.error("[visgrow:order] team alert failed:", err);
    }

    if (enquiry?.id) {
      await payload.update({
        collection: "enquiries",
        id: enquiry.id,
        data: { status: "enrolled", value: Math.round(amount / 100) },
      });
    }

    payload.logger.info(`[visgrow] Payment received: ${formatAud(amount)} from ${email} for ${programTitle}`);
    return { created: true };
  } catch (err) {
    // Release the lock so a retry (Stripe's, or the customer reloading the
    // thank-you page) can finish what this attempt could not.
    if (claimId) {
      try {
        await payload.delete({ collection: "payments", id: claimId });
      } catch {
        /* nothing more we can do */
      }
    }
    throw err;
  }
}
