import type { Metadata } from "next";
import Link from "next/link";
import { stripe } from "@/lib/stripe";
import SendLinkButton from "@/components/SendLinkButton";
import { fulfilCheckoutSession } from "@/lib/fulfil-order";

export const metadata: Metadata = {
  title: "Thank you | Visgrow",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/**
 * Shown after Stripe sends them back.
 *
 * It re-checks the payment with Stripe (using our secret key, so a made-up
 * URL proves nothing) and makes sure the order is recorded. The webhook does
 * the same; whichever arrives first wins and the other does nothing.
 */
export default async function ThankYouPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id: sessionId } = await searchParams;

  let name = "";
  let programName = "";
  let paid = false;
  let isCourse = false;
  let email = "";

  if (stripe && sessionId) {
    try {
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      paid = session.payment_status === "paid";
      if (paid) {
        try {
          await fulfilCheckoutSession(session);
        } catch (err) {
          // Never break the page the customer sees. Stripe's webhook retries.
          console.error("[visgrow:thank-you] could not record order:", err);
        }
      }
      name = session.customer_details?.name?.split(" ")[0] ?? "";
      email = (session.customer_details?.email ?? session.customer_email ?? "").toLowerCase();
      programName = session.metadata?.programTitle ?? "";
      isCourse = Boolean(session.metadata?.courseSlugs || session.metadata?.courseSlug);
    } catch {
      // A bad or expired id just means we show the generic version.
    }
  }

  const isAccelerator = /accelerator/i.test(programName);

  return (
    <section className="flex flex-1 items-center bg-brand-lavender py-16 lg:py-24">
      <div className="mx-auto w-full max-w-[640px] px-6 text-center lg:px-10">
        <div
          aria-hidden="true"
          className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-brand-gradient text-[30px] text-white"
        >
          ✓
        </div>

        <h1 className="mb-4 text-[clamp(30px,4vw,44px)] text-[var(--color-ink)]">
          {name ? `You're in, ${name}.` : paid ? "You're in." : "Thank you."}
        </h1>

        <p className="mb-8 text-[16px] leading-[1.65] text-brand-sub">
          {paid
            ? "Your payment went through and your receipt is on its way by email."
            : sessionId
              ? "Thanks. We're confirming your payment now. Your confirmation email will arrive shortly. If anything looks wrong, call us and we'll sort it."
              : "If you've just made a payment, your confirmation email is on its way. If you haven't received it, call us and we'll sort it out."}
          {programName && (
            <>
              {" "}
              You&apos;ve bought <strong className="text-[var(--color-ink)]">{programName}</strong>.
            </>
          )}
        </p>

        <div className="rounded-[18px] bg-white p-7 text-left lg:p-8">
          <h2 className="mb-4 text-[20px] text-[var(--color-ink)]">
            What happens next
          </h2>

          <ol className="flex flex-col gap-3.5">
            {isCourse ? (
              <>
                <li className="flex gap-3 text-[14.5px] leading-relaxed text-brand-sub">
                  <span className="font-black text-brand-purple">1.</span>
                  Check your email. Your order confirmation and tax invoice are
                  on their way.
                </li>
                <li className="flex gap-3 text-[14.5px] leading-relaxed text-brand-sub">
                  <span className="font-black text-brand-purple">2.</span>
                  Click the button below, or the button in your confirmation
                  email, to go straight in. No password needed.
                </li>
                <li className="flex gap-3 text-[14.5px] leading-relaxed text-brand-sub">
                  <span className="font-black text-brand-purple">3.</span>
                  <span>
                    Open <strong>My courses</strong>, watch each lesson, do the
                    task, pass the quiz and download your certificate.
                  </span>
                </li>
              </>
            ) : isAccelerator ? (
              <>
                <li className="flex gap-3 text-[14.5px] leading-relaxed text-brand-sub">
                  <span className="font-black text-brand-purple">1.</span>
                  Your program is already open. Go to the sign-in page, enter
                  this same email address, and we&apos;ll send you a link — no
                  password needed.
                </li>
                <li className="flex gap-3 text-[14.5px] leading-relaxed text-brand-sub">
                  <span className="font-black text-brand-purple">2.</span>
                  Day 1 opens now and a new day opens each day after that. If a
                  day's video isn&apos;t up yet, it appears as soon as it&apos;s ready.
                </li>
                <li className="flex gap-3 text-[14.5px] leading-relaxed text-brand-sub">
                  <span className="font-black text-brand-purple">3.</span>
                  Mustafa will be in touch within one business day to introduce
                  himself properly.
                </li>
              </>
            ) : (
              <>
                <li className="flex gap-3 text-[14.5px] leading-relaxed text-brand-sub">
                  <span className="font-black text-brand-purple">1.</span>
                  Mustafa will email you within one business day to book your
                  first session around your schedule.
                </li>
                <li className="flex gap-3 text-[14.5px] leading-relaxed text-brand-sub">
                  <span className="font-black text-brand-purple">2.</span>
                  Have your current resume and LinkedIn profile ready — we
                  review them before we meet, so the session isn&apos;t spent
                  reading.
                </li>
                <li className="flex gap-3 text-[14.5px] leading-relaxed text-brand-sub">
                  <span className="font-black text-brand-purple">3.</span>
                  Bring any rejection emails you&apos;ve kept. They&apos;re
                  often more revealing than people expect.
                </li>
              </>
            )}
          </ol>
        </div>

        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          {(isAccelerator || isCourse) &&
            (paid && email ? (
              <SendLinkButton email={email} />
            ) : (
              <Link
                href="/sign-in"
                className="rounded-full bg-brand-gradient px-7 py-3.5 text-[14.5px] font-extrabold text-white"
              >
                {isCourse ? "Open my courses" : "Open my program"}
              </Link>
            ))}
          <Link
            href="/"
            className="rounded-full border-2 border-[var(--color-line)] bg-white px-7 py-3.5 text-[14.5px] font-bold text-[var(--color-ink)] transition-colors hover:border-brand-purple"
          >
            Back to the website
          </Link>
        </div>

        <p className="mt-8 text-[13px] leading-relaxed text-brand-sub">
          Anything not right? Call{" "}
          <a href="tel:1300891365" className="font-semibold text-brand-purple">
            1300 891 365
          </a>{" "}
          — a real person answers.
        </p>
      </div>
    </section>
  );
}
