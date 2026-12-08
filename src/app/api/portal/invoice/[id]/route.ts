import { NextResponse } from "next/server";
import { getPayload } from "payload";
import config from "@payload-config";
import { stripe } from "@/lib/stripe";
import { getCurrentStudent } from "@/lib/lms-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Sends a customer to the tax invoice (or, failing that, the receipt) for one of
 * their own payments.
 *
 * The address is looked up from Stripe at the moment it is needed rather than
 * stored, so it is always current and nothing sensitive sits in our database.
 * Only the person who paid can use it: the payment must belong to the signed-in
 * customer, by their record or by the email they paid with.
 */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const student = await getCurrentStudent();
  if (!student) return NextResponse.redirect(new URL("/sign-in?problem=signedout", _req.url));

  const { id } = await ctx.params;
  const payload = await getPayload({ config });
  let payment;
  try {
    payment = await payload.findByID({ collection: "payments", id, depth: 0 });
  } catch {
    return new NextResponse("Not found.", { status: 404 });
  }

  const studentId = typeof payment.student === "object" ? payment.student?.id : payment.student;
  const mine =
    studentId === student.id ||
    (payment.customerEmail ?? "").toLowerCase() === student.email.toLowerCase();
  if (!mine) return new NextResponse("Not found.", { status: 404 });

  if (!stripe || !payment.stripeSessionId) {
    return new NextResponse("Your invoice will be emailed to you. Call 1300 891 365 if you need it now.", { status: 503 });
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(payment.stripeSessionId, {
      expand: ["invoice", "payment_intent.latest_charge"],
    });
    const invoice = session.invoice && typeof session.invoice === "object" ? session.invoice : null;
    if (invoice?.hosted_invoice_url) return NextResponse.redirect(invoice.hosted_invoice_url);

    const pi = session.payment_intent && typeof session.payment_intent === "object" ? session.payment_intent : null;
    const charge = pi?.latest_charge && typeof pi.latest_charge === "object" ? pi.latest_charge : null;
    if (charge?.receipt_url) return NextResponse.redirect(charge.receipt_url);
  } catch (err) {
    console.error("[visgrow:invoice] lookup failed:", err);
  }
  return new NextResponse("We couldn't fetch that invoice just now. Email admin@visgrow.com.au and we'll send it today.", { status: 502 });
}
