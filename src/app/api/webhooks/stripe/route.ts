import { NextResponse } from "next/server";
import { getPayload } from "payload";
import config from "@payload-config";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { fulfilCheckoutSession } from "@/lib/fulfil-order";
import { getSiteUrl } from "@/lib/site-url";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Where a payment becomes real.
 *
 * This is the normal route: Stripe signs the request and we verify it against
 * a secret only we hold. The thank-you page runs the same routine as a safety
 * net (it re-checks the payment with Stripe), so a missing or misconfigured
 * webhook can no longer leave a paid order unrecorded.
 */

const SITE = getSiteUrl();

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) {
    return NextResponse.json({ error: "Stripe is not configured." }, { status: 503 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Unsigned request." }, { status: 400 });
  }

  // Must be the raw body — parsing it first would break signature checking.
  const raw = await request.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(raw, signature, secret);
  } catch (err) {
    // A bad signature means this didn't come from Stripe. Refuse it.
    console.error("[visgrow:stripe] signature check failed:", err);
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  try {
    const payload = await getPayload({ config });

    switch (event.type) {
      // ------------------------------------------------------- payment taken
      case "checkout.session.completed": {
        // All the real work lives in one place, shared with the thank-you page.
        await fulfilCheckoutSession(event.data.object);
        break;
      }

      // ---------------------------------------------------------- refunded
      case "charge.refunded": {
        const charge = event.data.object;
        const intentId =
          typeof charge.payment_intent === "string" ? charge.payment_intent : null;
        if (!intentId) break;

        const match = await payload.find({
          collection: "payments",
          where: { stripePaymentIntentId: { equals: intentId } },
          limit: 1,
          depth: 0,
        });
        const record = match.docs[0];
        if (!record) break;

        const fully = charge.amount_refunded >= charge.amount;
        await payload.update({
          collection: "payments",
          id: record.id,
          data: { status: fully ? "refunded" : "partially_refunded" },
        });
        break;
      }

      // ---------------------------------------------------------- disputed
      case "charge.dispute.created": {
        const dispute = event.data.object;
        const intentId =
          typeof dispute.payment_intent === "string" ? dispute.payment_intent : null;
        if (!intentId) break;

        const match = await payload.find({
          collection: "payments",
          where: { stripePaymentIntentId: { equals: intentId } },
          limit: 1,
          depth: 0,
        });
        const record = match.docs[0];
        if (record) {
          await payload.update({
            collection: "payments",
            id: record.id,
            data: { status: "disputed" },
          });
          payload.logger.warn(
            `[visgrow] Payment disputed — respond in Stripe promptly: ${SITE}/admin/collections/payments/${record.id}`,
          );
        }
        break;
      }

      default:
        // Everything else is ignored on purpose.
        break;
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    // Returning 500 makes Stripe retry, which is what we want — better a
    // duplicate attempt (guarded above) than a payment we never recorded.
    console.error("[visgrow:stripe] handler failed:", err);
    return NextResponse.json({ error: "Handler failed." }, { status: 500 });
  }
}
