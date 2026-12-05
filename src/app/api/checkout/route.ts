import { NextResponse } from "next/server";
import { getPayload } from "payload";
import config from "@payload-config";
import { stripe, priceToCents } from "@/lib/stripe";
import { callerKey, rateLimit } from "@/lib/rate-limit";
import { ACCELERATOR_COMING_SOON } from "@/lib/site-config";
import { getReadyDayCount, ACCELERATOR_TOTAL_DAYS } from "@/lib/cms";
import { getSiteUrl } from "@/lib/site-url";
import { getPublishedCourse, courseIsReady, courseCents } from "@/lib/short-courses";
import { priceBundle } from "@/lib/bundle";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SITE = getSiteUrl();

/**
 * Starts a Stripe Checkout session.
 *
 * The price is read from the CMS here on the server, never taken from the
 * browser. If the amount came from the client, anyone could pay $1 for a
 * $3,499 program by editing the request.
 */
export async function POST(request: Request) {
  if (!stripe) {
    return NextResponse.json(
      { error: "Card payment isn't switched on yet. Please get in touch and we'll invoice you." },
      { status: 503 },
    );
  }

  const limit = rateLimit(callerKey(request, "checkout"), {
    max: 10,
    windowMs: 10 * 60_000,
  });
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many attempts. Wait a few minutes and try again." },
      { status: 429 },
    );
  }

  let slug = "";
  let courseSlugs: string[] = [];
  let email = "";
  let agreed = false;
  try {
    const body = await request.json();
    slug = String(body.programSlug ?? "").trim();
    const many = Array.isArray(body.courseSlugs) ? body.courseSlugs : [];
    const one = body.courseSlug ? [body.courseSlug] : [];
    // De-duplicated and capped, so nobody can build a giant basket.
    courseSlugs = [...new Set([...one, ...many].map((v) => String(v).trim()).filter(Boolean))].slice(0, 20);
    email = String(body.email ?? "").trim().toLowerCase();
    agreed = body.agreedToTerms === true;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Nobody pays without agreeing to the Terms and Refund Policy. The button is
  // disabled until the box is ticked, and the server checks it as well.
  if (!agreed) {
    return NextResponse.json(
      { error: "Please agree to the Terms and Refund Policy before paying." },
      { status: 400 },
    );
  }

  if (!slug && !courseSlugs.length) {
    return NextResponse.json({ error: "No program selected." }, { status: 422 });
  }

  // ---- One or more short courses. Prices come from the saved courses, never
  // from the browser, and the bundle saving is worked out here too.
  if (courseSlugs.length) {
    try {
      const courses = [];
      for (const cs of courseSlugs) {
        const course = await getPublishedCourse(cs);
        if (!course) {
          return NextResponse.json({ error: "We couldn't find one of those courses." }, { status: 404 });
        }
        if (course.isFree) {
          return NextResponse.json(
            { error: `${course.title} is free. Sign up for it instead.` },
            { status: 409 },
          );
        }
        if (!courseIsReady(course)) {
          return NextResponse.json(
            { error: `${course.title} isn't open for enrolment yet.` },
            { status: 409 },
          );
        }
        const cents = courseCents(course);
        if (!cents) {
          return NextResponse.json(
            { error: `${course.title} doesn't have a price yet. Please get in touch.` },
            { status: 409 },
          );
        }
        courses.push({ course, cents });
      }

      const offer = priceBundle(
        courses.map((c) => ({ key: c.course.slug ?? String(c.course.id), cents: c.cents })),
      );

      const session = await stripe.checkout.sessions.create({
        mode: "payment",
        payment_method_types: ["card"],
        customer_email: email || undefined,
        line_items: courses.map(({ course, cents }) => {
          const isFree = offer.free.has(course.slug ?? String(course.id));
          return {
            quantity: 1,
            price_data: {
              currency: "aud",
              // The free one stays on the invoice at $0, so the customer can
              // see exactly what the offer gave them.
              unit_amount: isFree ? 0 : cents,
              product_data: {
                name: isFree ? `${course.title} (free with your bundle)` : course.title,
                description: course.tagline || undefined,
              },
            },
          };
        }),
        metadata: {
          courseSlugs: courses.map((c) => c.course.slug ?? "").join(","),
          programTitle: courses.map((c) => c.course.title).join(", ").slice(0, 480),
          termsAccepted: "yes",
        },
        success_url: `${SITE}/payment/thank-you?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url:
          courses.length === 1
            ? `${SITE}/academy/courses/${courses[0].course.slug}?payment=cancelled`
            : `${SITE}/catalogue?payment=cancelled`,
        invoice_creation: {
          enabled: true,
          invoice_data: {
            description: "Visgrow Academy — thank you for your order.",
            footer: "Questions? Reply to your confirmation email or call 1300 891 365.",
          },
        },
        consent_collection: { terms_of_service: "required" },
        custom_text: {
          terms_of_service_acceptance: {
            message: `I agree to the [Terms & Conditions](${SITE}/terms-of-use), including the [Refund Policy](${SITE}/refund-policy).`,
          },
        },
        billing_address_collection: "auto",
        allow_promotion_codes: true,
        expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
      });
      return NextResponse.json({ url: session.url });
    } catch (err) {
      console.error("[visgrow:checkout] course checkout failed:", err);
      return NextResponse.json(
        { error: "We couldn't start the payment. Please try again, or call us." },
        { status: 500 },
      );
    }
  }

  try {
    const payload = await getPayload({ config });
    const found = await payload.find({
      collection: "programs",
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 0,
    });

    const program = found.docs[0];
    if (!program) {
      return NextResponse.json({ error: "We couldn't find that program." }, { status: 404 });
    }

    if (
      slug === "14-day-accelerator" &&
      (ACCELERATOR_COMING_SOON || (await getReadyDayCount()) < ACCELERATOR_TOTAL_DAYS)
    ) {
      return NextResponse.json(
        { error: "The 14-Day Career Accelerator is coming soon. Register your interest and we'll let you know." },
        { status: 409 },
      );
    }

    const amount = priceToCents(program.price);
    if (!amount) {
      return NextResponse.json(
        {
          error:
            "This program is priced individually. Get in touch and we'll confirm the cost with you first.",
        },
        { status: 409 },
      );
    }

    const includes = (program.includes ?? [])
      .map((i) => i.item)
      .filter(Boolean)
      .slice(0, 4)
      .join(" · ");

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      customer_email: email || undefined,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "aud",
            unit_amount: amount,
            product_data: {
              name: program.title,
              description: includes || program.tagline || undefined,
            },
          },
        },
      ],
      // Carried through to the webhook so we know what was bought.
      metadata: {
        programSlug: slug,
        programId: String(program.id),
        programTitle: program.title,
        termsAccepted: "yes",
      },
      success_url: `${SITE}/payment/thank-you?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${SITE}${program.pageUrl ?? "/"}?payment=cancelled`,

      // Australian tax invoices, sent by Stripe automatically.
      invoice_creation: { enabled: true },

      // They must accept the terms before paying, and Stripe records that
      // they did — which matters if a refund is ever disputed.
      consent_collection: { terms_of_service: "required" },
      custom_text: {
        terms_of_service_acceptance: {
          message: `I agree to the [Terms & Conditions](${SITE}/terms-of-use), including the [Refund Policy](${SITE}/refund-policy).`,
        },
      },

      billing_address_collection: "auto",
      allow_promotion_codes: true,
      expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("[visgrow:checkout] failed:", err);
    return NextResponse.json(
      { error: "We couldn't start the payment. Please try again, or call us." },
      { status: 500 },
    );
  }
}
