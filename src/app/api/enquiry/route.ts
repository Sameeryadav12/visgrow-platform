import { NextResponse } from "next/server";
import { getPayload } from "payload";
import config from "@payload-config";
import { sendLeadNotification, type Lead } from "@/lib/email";
import { callerKey, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

/**
 * Every lead-generation form on the website posts here.
 *
 * What it does, in order:
 *   1. Throws away obvious bots (hidden field filled in, or form submitted
 *      impossibly fast) without telling them.
 *   2. Validates the details.
 *   3. Ignores an identical submission made seconds ago (double click).
 *   4. Saves a copy in the website's own database, as a safety net.
 *   5. Emails the team + the Zoho CRM parser. This is the step that decides
 *      success: if it fails the visitor is told to try again, and is never
 *      shown a confirmation for an enquiry nobody received.
 *
 * Nothing is ever emailed to the visitor.
 */

type Body = {
  form?: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  email?: string;
  phone?: string;
  organisation?: string;
  service?: string;
  enquiryType?: string;
  audience?: string;
  message?: string;
  marketingConsent?: boolean;
  source?: string;
  // spam traps
  website?: string;
  startedAt?: number;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clean = (v: unknown, max = 200) =>
  (typeof v === "string" ? v : "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max);
const oneLine = (v: unknown, max = 200) => clean(v, max).replace(/[\r\n]+/g, " ");

// Identical submissions within this window count as one. In memory, so it
// resets on restart, which is fine for catching a double click.
const recent = new Map<string, number>();
const DUPLICATE_WINDOW_MS = 2 * 60_000;

const needsPhone = (service: string) => /internship/i.test(service);

export async function POST(request: Request) {
  const limit = rateLimit(callerKey(request, "enquiry"), { max: 8, windowMs: 10 * 60_000 });
  if (!limit.ok) {
    return NextResponse.json(
      { error: "That's a few too many in a short time. Please try again shortly, or call us on 1300 891 365." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  let body: Body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Something was wrong with that request. Please try again." }, { status: 400 });
  }

  // ---- 1. Spam traps. Answer "ok" so a bot learns nothing.
  const trap = clean(body.website);
  const startedAt = Number(body.startedAt);
  const tooFast = Number.isFinite(startedAt) && startedAt > 0 && Date.now() - startedAt < 1500;
  if (trap || tooFast) {
    console.warn(`[visgrow:enquiry] dropped as spam (trap=${Boolean(trap)} tooFast=${tooFast})`);
    return NextResponse.json({ ok: true }, { status: 200 });
  }

  // ---- 2. Validate.
  let firstName = oneLine(body.firstName, 80);
  let lastName = oneLine(body.lastName, 80);
  if (!firstName && body.name) {
    const parts = oneLine(body.name, 160).split(/\s+/);
    firstName = parts.shift() ?? "";
    lastName = parts.join(" ");
  }
  const email = oneLine(body.email, 160).toLowerCase();
  const phone = oneLine(body.phone, 40);
  const organisation = oneLine(body.organisation, 160);
  const service = oneLine(body.service || body.enquiryType, 160);
  const message = clean(body.message, 4000);
  const form = oneLine(body.form, 80) || "Website form";
  const page = oneLine(body.source, 200) || request.headers.get("referer") || "";

  if (!firstName) {
    return NextResponse.json({ error: "Please enter your name." }, { status: 422 });
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "That email address doesn't look right." }, { status: 422 });
  }
  if (phone && !/^[+()\d][\d\s()+-]{6,}$/.test(phone)) {
    return NextResponse.json({ error: "That phone number doesn't look right." }, { status: 422 });
  }
  if (needsPhone(service) && !phone) {
    return NextResponse.json(
      { error: "Please add a contact number so we can speak with you." },
      { status: 422 },
    );
  }

  const lead: Lead = {
    form,
    page,
    firstName,
    lastName,
    email,
    phone: phone || undefined,
    organisation: organisation || undefined,
    service: service || undefined,
    message: message || undefined,
    marketingConsent: body.marketingConsent === true,
  };

  // ---- 3. Duplicate submissions.
  const key = [email, service, form, message.slice(0, 80)].join("|");
  const now = Date.now();
  for (const [k, t] of recent) if (now - t > DUPLICATE_WINDOW_MS) recent.delete(k);
  if (recent.has(key)) {
    return NextResponse.json({ ok: true, duplicate: true }, { status: 200 });
  }

  // ---- 4. Safety-net copy in the database. Never blocks the request.
  const audience = (["student", "employer", "education"] as const).includes(
    body.audience as "student" | "employer" | "education",
  )
    ? (body.audience as "student" | "employer" | "education")
    : "student";
  try {
    const payload = await getPayload({ config });
    await payload.create({
      collection: "enquiries",
      data: {
        name: [firstName, lastName].filter(Boolean).join(" "),
        email,
        phone: phone || undefined,
        organisation: organisation || undefined,
        audience,
        enquiryType: service || form,
        message: message || undefined,
        source: `${form} · ${page}`.slice(0, 250),
        consent: lead.marketingConsent,
        status: "new",
      },
    });
  } catch (err) {
    console.error("[visgrow:enquiry] database copy failed (continuing):", err);
  }

  // ---- 5. The email is what counts.
  try {
    await sendLeadNotification(lead);
  } catch (err) {
    console.error("[visgrow:enquiry] EMAIL FAILED:", err);
    console.error("[visgrow:enquiry:undelivered]", JSON.stringify(lead));
    return NextResponse.json(
      { error: "We couldn't send your enquiry just now. Please try again, or call us on 1300 891 365." },
      { status: 502 },
    );
  }

  recent.set(key, now);
  return NextResponse.json({ ok: true }, { status: 200 });
}
