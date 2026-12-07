import { Resend } from "resend";
import { getSiteUrl } from "@/lib/site-url";

const apiKey = process.env.RESEND_API_KEY;
const from = process.env.EMAIL_FROM || "Visgrow <admin@visgrow.com.au>";
// Customer replies go to the same mailbox the emails are sent from.
const replyTo = process.env.EMAIL_REPLY_TO || "admin@visgrow.com.au";
const to = process.env.EMAIL_TO || "admin@visgrow.com.au";
const siteUrl = getSiteUrl();

const resend = apiKey ? new Resend(apiKey) : null;

export type EnquiryPayload = {
  id?: string | number;
  name: string;
  email: string;
  phone?: string;
  organisation?: string;
  audience?: string;
  enquiryType?: string;
  message?: string;
  source?: string;
};

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");


/**
 * A button that survives Outlook.
 *
 * Outlook for Windows ignores gradients, border-radius and padding on links,
 * so a gradient-only button turned into white text on a white page: a blank
 * gap with a thin link that only showed on hover. This sets a solid purple
 * background on a table cell (which Outlook honours), puts the gradient on
 * top for every other mail app, and keeps the label white and bold.
 */
const btn = (href: string, label: string) => `
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate">
    <tr>
      <td align="center" bgcolor="#6918dc"
          style="border-radius:999px;background-color:#6918dc;background-image:linear-gradient(90deg,#6918dc,#b625b9,#e94b6c,#f6a83d);padding:14px 30px">
        <a href="${href}" target="_blank"
           style="font-family:Arial,Helvetica,sans-serif;font-size:15px;font-weight:bold;line-height:20px;color:#ffffff;text-decoration:none;display:inline-block">
          <span style="color:#ffffff">${esc(label)}</span>
        </a>
      </td>
    </tr>
  </table>`;

const row = (label: string, value?: string) =>
  value
    ? `<tr>
         <td style="padding:6px 14px 6px 0;color:#5c5470;font:600 13px system-ui;white-space:nowrap;vertical-align:top">${esc(label)}</td>
         <td style="padding:6px 0;color:#241a33;font:400 14px system-ui">${esc(value)}</td>
       </tr>`
    : "";

/** Tells the Visgrow team a new lead came in. */
async function notifyTeam(e: EnquiryPayload) {
  if (!resend) return { skipped: true as const };

  const subject = `New enquiry — ${e.name}${e.enquiryType ? ` · ${e.enquiryType}` : ""}`;

  const html = `
    <div style="max-width:560px;margin:0 auto;font-family:system-ui,sans-serif">
      <div style="height:5px;background:linear-gradient(90deg,#6918dc,#b625b9,#e94b6c,#f6a83d);border-radius:4px"></div>
      <h2 style="margin:22px 0 4px;color:#241a33;font-size:20px">New enquiry from the website</h2>
      <p style="margin:0 0 20px;color:#5c5470;font-size:14px">Reply within one business day — that's what the site promises.</p>
      <table style="border-collapse:collapse;width:100%">
        ${row("Name", e.name)}
        ${row("Email", e.email)}
        ${row("Phone", e.phone)}
        ${row("Organisation", e.organisation)}
        ${row("Interested in", e.enquiryType)}
        ${row("Came from", e.source)}
      </table>
      ${
        e.message
          ? `<div style="margin-top:20px;padding:16px;background:#f8f5ff;border-radius:12px">
               <p style="margin:0 0 6px;color:#5c5470;font:600 12px system-ui;text-transform:uppercase;letter-spacing:.6px">In their words</p>
               <p style="margin:0;color:#241a33;font-size:14px;line-height:1.6;white-space:pre-wrap">${esc(e.message)}</p>
             </div>`
          : ""
      }
      <p style="margin-top:24px">
        ${btn(`${siteUrl}/admin/collections/enquiries${e.id ? `/${e.id}` : ""}`, "Open in admin")}
      </p>
    </div>`;

  return resend.emails.send({
    from,
    to,
    subject,
    html,
    replyTo: e.email,
  });
}

/** Confirms to the person that a human will actually get back to them. */
async function confirmToLead(e: EnquiryPayload) {
  if (!resend) return { skipped: true as const };

  const html = `
    <div style="max-width:540px;margin:0 auto;font-family:system-ui,sans-serif">
      <div style="height:5px;background:linear-gradient(90deg,#6918dc,#b625b9,#e94b6c,#f6a83d);border-radius:4px"></div>
      <h2 style="margin:22px 0 10px;color:#241a33;font-size:21px">Thanks ${esc(e.name.split(" ")[0])} — we've got it.</h2>
      <p style="margin:0 0 14px;color:#241a33;font-size:15px;line-height:1.65">
        Mustafa will come back to you within one business day. Not a sales sequence — an actual conversation about where you're stuck.
      </p>
      <p style="margin:0 0 14px;color:#5c5470;font-size:14px;line-height:1.65">
        If we're not the right fit for what you need, we'll tell you that instead of selling you something.
      </p>
      <p style="margin:22px 0 0;color:#5c5470;font-size:13px;line-height:1.6">
        In the meantime, the free masterclass covers the mistakes that get most applications filtered out before a human reads them.
      </p>
      <p style="margin:14px 0 0">
        ${btn(`${siteUrl}/masterclass`, `Watch the free masterclass`)}
      </p>
      <p style="margin:28px 0 0;color:#8c85a0;font-size:12px;line-height:1.6">
        Visgrow · Adelaide, South Australia<br>
        You're getting this because you filled in a form at ${esc(siteUrl.replace(/^https?:\/\//, ""))}.
      </p>
    </div>`;

  return resend.emails.send({
    from,
    replyTo,
    to: e.email,
    subject: "We got your message — Visgrow",
    html,
  });
}

/**
 * The sign-in link for the customer portal.
 *
 * Throws on failure, unlike the enquiry emails — if this doesn't arrive the
 * student simply cannot get in, so we want to know about it.
 */
export async function sendSignInLink({
  name,
  email,
  token,
}: {
  name: string;
  email: string;
  token: string;
}) {
  if (!resend) {
    // In development without a mail key, print the link so it's still testable.
    console.warn(
      `[visgrow:lms] No RESEND_API_KEY. Sign-in link for ${email}:\n  ${siteUrl}/api/lms/verify?token=${token}`,
    );
    return;
  }

  const link = `${siteUrl}/api/lms/verify?token=${token}`;

  const html = `
    <div style="max-width:520px;margin:0 auto;font-family:system-ui,sans-serif">
      <div style="height:5px;background:linear-gradient(90deg,#6918dc,#b625b9,#e94b6c,#f6a83d);border-radius:4px"></div>
      <h2 style="margin:22px 0 10px;color:#241a33;font-size:21px">Here's your way in, ${esc(name.split(" ")[0])}.</h2>
      <p style="margin:0 0 20px;color:#241a33;font-size:15px;line-height:1.65">
        Click below to open your Visgrow portal. No password needed.
      </p>
      <p style="margin:0 0 22px">
        ${btn(`${link}`, `Open my portal`)}
      </p>
      <p style="margin:0 0 6px;color:#5c5470;font-size:13px;line-height:1.6">
        This link works once and expires in 30 minutes. If it's expired, just ask for a new one.
      </p>
      <p style="margin:0;color:#8c85a0;font-size:12px;line-height:1.6">
        If you didn't ask for this, you can ignore it — nobody can get into your account without this email.
      </p>
    </div>`;

  const result = await resend.emails.send({
    from,
    replyTo,
    to: email,
    subject: "Your Visgrow sign-in link",
    html,
  });

  if (result.error) {
    console.error("[visgrow:lms] sign-in email failed:", result.error);
    throw new Error("Could not send the sign-in email.");
  }
}

/**
 * Their scorecard result, emailed.
 *
 * Deliberately not a teaser. They've already seen the whole thing on the
 * page, so holding anything back here would only be annoying — and the one
 * free action is the part most likely to get them to trust us enough to buy
 * something later.
 *
 * Never throws: they already have their result, and a failed email must not
 * turn a good experience into an error message.
 */
export async function sendScorecardResult({
  name,
  email,
  result,
}: {
  name: string;
  email: string;
  result: {
    overall: number;
    band: { title: string; summary: string };
    areas: { label: string; percent: number }[];
    weakest: { label: string; problem: string; firstStep: string };
  };
}) {
  if (!resend) {
    console.warn(`[visgrow:scorecard] No RESEND_API_KEY. Result email skipped for ${email}.`);
    return;
  }

  const bars = result.areas
    .map(
      (a) => `
      <tr>
        <td style="padding:6px 0;font:600 14px system-ui;color:#241a33">${esc(a.label)}</td>
        <td style="padding:6px 0;text-align:right;font:700 14px system-ui;color:#5c5470">${a.percent}%</td>
      </tr>`,
    )
    .join("");

  const html = `
    <div style="max-width:560px;margin:0 auto;font-family:system-ui,sans-serif">
      <div style="height:5px;background:linear-gradient(90deg,#6918dc,#b625b9,#e94b6c,#f6a83d);border-radius:4px"></div>

      <h2 style="margin:22px 0 6px;color:#241a33;font-size:21px">Your score: ${result.overall}/100</h2>
      <p style="margin:0 0 18px;color:#6918dc;font-size:15px;font-weight:700">${esc(result.band.title)}</p>

      <p style="margin:0 0 22px;color:#241a33;font-size:15px;line-height:1.7">${esc(result.band.summary)}</p>

      <table style="width:100%;border-collapse:collapse;margin:0 0 24px">${bars}</table>

      <div style="border:2px solid #6918dc;border-radius:14px;padding:20px;margin:0 0 22px">
        <p style="margin:0 0 8px;color:#e94b6c;font:800 11px system-ui;letter-spacing:1.2px;text-transform:uppercase">
          Fix this first — ${esc(result.weakest.label)}
        </p>
        <p style="margin:0 0 14px;color:#241a33;font-size:14.5px;line-height:1.7">${esc(result.weakest.problem)}</p>
        <div style="background:#f8f5ff;border-radius:10px;padding:14px">
          <p style="margin:0 0 6px;color:#6918dc;font:800 11px system-ui;letter-spacing:1.2px;text-transform:uppercase">Do this week — free</p>
          <p style="margin:0;color:#5c5470;font-size:14px;line-height:1.65">${esc(result.weakest.firstStep)}</p>
        </div>
      </div>

      <p style="margin:0 0 22px">
        ${btn(`${siteUrl}/students-graduates`, `See how we fix this with you`)}
      </p>

      <p style="margin:0 0 6px;color:#5c5470;font-size:13px;line-height:1.6">
        Rather just talk it through? Call 1300 891 365. The first conversation costs nothing.
      </p>
      <p style="margin:0;color:#8c85a0;font-size:12px;line-height:1.6">
        This measures how prepared you are — it can't predict whether you'll get a job, and we won't pretend otherwise.<br>
        Visgrow · Adelaide, South Australia
      </p>
    </div>`;

  try {
    const res = await resend.emails.send({
      from,
      replyTo,
      to: email,
      subject: `${esc(name.split(" ")[0])}, your job-readiness score: ${result.overall}/100`,
      html,
    });
    if (res.error) console.error("[visgrow:scorecard] result email failed:", res.error);
  } catch (err) {
    console.error("[visgrow:scorecard] result email failed:", err);
  }
}

/**
 * The welcome email, sent once when a customer record is created.
 *
 * Without it, someone pays and then hears nothing — and a portal nobody has
 * been told about is a portal nobody uses. This is also the moment where
 * buyer's remorse is strongest, so the email's job is to make the purchase
 * feel real and give them one thing to do.
 *
 * Never throws. A failed welcome email must not stop the customer record
 * being created; they can always request a sign-in link themselves.
 */
export async function sendPortalWelcome({
  name,
  email,
}: {
  name: string;
  email: string;
}) {
  if (!resend) {
    console.warn(`[visgrow:portal] No RESEND_API_KEY. Welcome email skipped for ${email}.`);
    return;
  }

  const html = `
    <div style="max-width:520px;margin:0 auto;font-family:system-ui,sans-serif">
      <div style="height:5px;background:linear-gradient(90deg,#6918dc,#b625b9,#e94b6c,#f6a83d);border-radius:4px"></div>
      <h2 style="margin:22px 0 10px;color:#241a33;font-size:21px">You're in, ${esc(name.split(" ")[0])}.</h2>
      <p style="margin:0 0 18px;color:#241a33;font-size:15px;line-height:1.65">
        Your Visgrow portal is ready. Everything lives there — your program,
        anything we write for you, and every session we book together. One
        place, nothing to keep track of.
      </p>
      <p style="margin:0 0 22px;color:#241a33;font-size:15px;line-height:1.65">
        There's no password. Enter this email address and we'll send you a link.
      </p>
      <p style="margin:0 0 22px">
        ${btn(`${siteUrl}/sign-in`, `Open my portal`)}
      </p>
      <p style="margin:0;color:#8c85a0;font-size:12px;line-height:1.6">
        Questions? Reply to this email, or call 1300 891 365.<br>
        Visgrow · Adelaide, South Australia
      </p>
    </div>`;

  try {
    const result = await resend.emails.send({
      from,
      replyTo,
      to: email,
      subject: "Your Visgrow portal is ready",
      html,
    });
    if (result.error) {
      console.error("[visgrow:portal] welcome email failed:", result.error);
    }
  } catch (err) {
    console.error("[visgrow:portal] welcome email failed:", err);
  }
}

/**
 * The order confirmation, sent by the payment webhook.
 *
 * Stripe also emails its own receipt, and its invoice is linked from here, so
 * the customer has a proper tax invoice without anyone at Visgrow sending it.
 * This email is the friendly one: what they bought, how to get in.
 */
export async function sendOrderConfirmation({
  name,
  email,
  items,
  amount,
  invoiceUrl,
  receiptUrl,
  learnerPath,
  signInUrl,
}: {
  name: string;
  email: string;
  items: string[];
  amount: string;
  invoiceUrl?: string | null;
  receiptUrl?: string | null;
  /** Where to send them first, e.g. "/my-courses". */
  learnerPath: string;
  /** A one-time link that signs them straight in, so there is nothing to type. */
  signInUrl?: string;
}) {
  if (!resend) {
    console.warn(`[visgrow:portal] No RESEND_API_KEY. Order confirmation skipped for ${email}.`);
    return;
  }

  const list = items
    .map((i) => `<li style="margin:0 0 6px">${esc(i)}</li>`)
    .join("");
  const docLink = invoiceUrl || receiptUrl;

  const html = `
    <div style="max-width:520px;margin:0 auto;font-family:system-ui,sans-serif">
      <div style="height:5px;background:linear-gradient(90deg,#6918dc,#b625b9,#e94b6c,#f6a83d);border-radius:4px"></div>
      <h2 style="margin:22px 0 10px;color:#241a33;font-size:21px">Thank you, ${esc(name.split(" ")[0] || "there")}. You're in.</h2>
      <p style="margin:0 0 14px;color:#241a33;font-size:15px;line-height:1.65">Here's what you bought:</p>
      <ul style="margin:0 0 14px;padding-left:20px;color:#241a33;font-size:15px;line-height:1.5">${list}</ul>
      <p style="margin:0 0 18px;color:#241a33;font-size:15px"><strong>Total paid: ${esc(amount)}</strong></p>
      <p style="margin:0 0 22px;color:#241a33;font-size:15px;line-height:1.65">
        Click below to go straight in. There's no password to make.
      </p>
      <p style="margin:0 0 10px">
        ${btn(`${signInUrl || `${siteUrl}/sign-in`}`, `Open my ${learnerPath === "/my-courses" ? "courses" : "portal"}`)}
      </p>
      <p style="margin:0 0 22px;color:#5c5470;font-size:12.5px;line-height:1.6">
        This button works once and lasts 24 hours. After that, go to ${siteUrl}/sign-in and we'll email you a fresh link.
      </p>
      ${
        docLink
          ? `<p style="margin:0 0 18px;color:#241a33;font-size:14px;line-height:1.6">Your tax invoice and receipt: <a href="${docLink}" style="color:#6918dc">view or download</a>. Stripe also emails you a copy.</p>`
          : `<p style="margin:0 0 18px;color:#241a33;font-size:14px;line-height:1.6">Stripe is emailing you a receipt separately.</p>`
      }
      <p style="margin:0;color:#8c85a0;font-size:12px;line-height:1.6">
        Questions? Reply to this email, or call 1300 891 365.<br>
        Visgrow · Adelaide, South Australia
      </p>
    </div>`;

  try {
    const result = await resend.emails.send({
      from,
      replyTo,
      to: email,
      subject: "Your Visgrow order",
      html,
    });
    if (result.error) {
      console.error("[visgrow:portal] order email failed:", result.error);
    }
  } catch (err) {
    console.error("[visgrow:portal] order email failed:", err);
  }
}


/**
 * Tells the team, straight away, that someone has paid.
 *
 * Says what they bought and whether anything is waiting on a human. Coaching,
 * gap analysis and internships need Mustafa to make contact; short courses and
 * the Accelerator open automatically, so for those it is just good news.
 * Never throws: the order is already recorded by the time this runs.
 */
export async function sendAdminPurchaseAlert({
  customerName,
  customerEmail,
  customerPhone,
  items,
  amount,
  kind,
  paymentId,
  studentId,
}: {
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  items: string[];
  amount: string;
  kind: "course" | "accelerator" | "program";
  paymentId?: number;
  studentId?: number;
}) {
  if (!resend) {
    console.warn(`[visgrow:order] No RESEND_API_KEY. Team alert skipped for ${customerEmail}.`);
    return;
  }

  const action =
    kind === "program"
      ? "Action needed: contact them within one business day to book the first session and send the details for what they bought."
      : kind === "accelerator"
        ? "Their 14-Day Accelerator opened automatically. A personal hello from you within a business day is a nice touch."
        : "Their course access opened automatically. Nothing to send.";

  const html = `
    <div style="max-width:560px;margin:0 auto;font-family:Arial,Helvetica,sans-serif">
      <div style="height:5px;background:linear-gradient(90deg,#6918dc,#b625b9,#e94b6c,#f6a83d);border-radius:4px"></div>
      <h2 style="margin:22px 0 4px;color:#241a33;font-size:20px">New purchase: ${esc(amount)}</h2>
      <p style="margin:0 0 18px;color:#5c5470;font-size:14px">${esc(items.join(", "))}</p>
      <table style="border-collapse:collapse;width:100%">
        ${row("Customer", customerName)}
        ${row("Email", customerEmail)}
        ${row("Phone", customerPhone)}
        ${row("Bought", items.join(", "))}
        ${row("Paid", amount)}
      </table>
      <div style="margin-top:20px;padding:16px;background:${kind === "program" ? "#fff4e5" : "#f8f5ff"};border-radius:12px">
        <p style="margin:0;color:#241a33;font-size:14px;line-height:1.6"><strong>${esc(action)}</strong></p>
      </div>
      <p style="margin:24px 0 0">
        ${btn(`${siteUrl}/admin/collections/payments${paymentId ? `/${paymentId}` : ""}`, "Open payment in admin")}
      </p>
      ${
        studentId
          ? `<p style="margin:14px 0 0;font-size:13px"><a href="${siteUrl}/admin/collections/students/${studentId}" style="color:#6918dc">Open the customer record</a></p>`
          : ""
      }
    </div>`;

  try {
    const result = await resend.emails.send({
      from,
      to,
      replyTo: customerEmail || replyTo,
      subject: `New purchase: ${amount} · ${items.join(", ").slice(0, 80)}`,
      html,
    });
    if (result.error) console.error("[visgrow:order] team alert failed:", result.error);
  } catch (err) {
    console.error("[visgrow:order] team alert failed:", err);
  }
}

/**
 * The daily digest: who Mustafa owes a call today.
 *
 * The point is that he never has to remember to open the admin. If there's
 * nothing to do, nothing is sent — a digest that arrives every day saying
 * "nothing today" trains you to ignore it.
 */
export async function sendDailyDigest({
  due,
  fresh,
  stalled,
}: {
  due: { id: string | number; name: string; phone?: string | null; enquiryType?: string | null; followUpDate?: string | null }[];
  fresh: { id: string | number; name: string; enquiryType?: string | null }[];
  stalled: { name: string; email: string; days: number }[];
}) {
  if (!resend) return { skipped: true as const };
  if (!due.length && !fresh.length && !stalled.length) return { skipped: true as const };

  const item = (label: string, sub: string, href: string) => `
    <li style="margin:0 0 10px;padding:12px 14px;background:#f8f5ff;border-radius:10px;list-style:none">
      <a href="${href}" style="color:#241a33;font:700 14.5px system-ui;text-decoration:none">${esc(label)}</a>
      <div style="color:#5c5470;font:400 13px system-ui;margin-top:2px">${esc(sub)}</div>
    </li>`;

  const section = (title: string, rows: string[]) =>
    rows.length
      ? `<h3 style="margin:26px 0 10px;color:#241a33;font-size:15px">${title}</h3>
         <ul style="margin:0;padding:0">${rows.join("")}</ul>`
      : "";

  const html = `
    <div style="max-width:560px;margin:0 auto;font-family:system-ui,sans-serif">
      <div style="height:5px;background:linear-gradient(90deg,#6918dc,#b625b9,#e94b6c,#f6a83d);border-radius:4px"></div>
      <h2 style="margin:22px 0 4px;color:#241a33;font-size:20px">Today's follow-ups</h2>
      <p style="margin:0;color:#5c5470;font-size:13.5px">
        ${due.length + fresh.length} ${due.length + fresh.length === 1 ? "person" : "people"} waiting on you.
      </p>

      ${section(
        "⏰ Follow up today",
        due.map((d) =>
          item(
            d.name,
            [d.enquiryType, d.phone].filter(Boolean).join(" · ") || "No details yet",
            `${siteUrl}/admin/collections/enquiries/${d.id}`,
          ),
        ),
      )}

      ${section(
        "🔵 New, not contacted yet",
        fresh.map((f) =>
          item(f.name, f.enquiryType || "No details yet", `${siteUrl}/admin/collections/enquiries/${f.id}`),
        ),
      )}

      ${section(
        "😴 Students who've gone quiet",
        stalled.map((s) =>
          item(s.name, `No sign-in for ${s.days} days · ${s.email}`, `${siteUrl}/admin/collections/students`),
        ),
      )}

      <p style="margin:28px 0 0;color:#8c85a0;font-size:12px;line-height:1.6">
        Sent because there was something to act on. Quiet days get no email.
      </p>
    </div>`;

  return resend.emails.send({
    from,
    replyTo,
    to,
    subject: `Visgrow — ${due.length + fresh.length} to follow up today`,
    html,
  });
}

/**
 * The Accelerator's daily check-in: "Day N is open."
 *
 * This is what the Accelerator page means by daily check-ins. It goes out once
 * a day, from day 2 (day 1 is covered by the order email), until day 14. It is
 * short on purpose: one reason to open today's lesson, one button.
 * Throws so the caller can record failures; the daily job catches them.
 */
export async function sendAcceleratorDaily({
  name,
  email,
  day,
  title,
}: {
  name: string;
  email: string;
  day: number;
  title?: string | null;
}) {
  if (!resend) return { skipped: true as const };

  const first = name.split(" ")[0] || "there";
  const last = day >= 14;
  const lines: Record<number, string> = {
    2: "Day 1 is done, which is the hardest bit. Today builds on it.",
    7: "You're halfway. Most people who start something never get here.",
    13: "One day to go. Finish strong.",
  };
  const lead =
    lines[day] ?? (last ? "This is the last day. Finish it, and you'll have a plan you can act on." : "A short session today keeps the momentum going.");

  const html = `
    <div style="max-width:520px;margin:0 auto;font-family:Arial,Helvetica,sans-serif">
      <div style="height:5px;background:linear-gradient(90deg,#6918dc,#b625b9,#e94b6c,#f6a83d);border-radius:4px"></div>
      <h2 style="margin:22px 0 10px;color:#241a33;font-size:21px">Day ${day} is open, ${esc(first)}.</h2>
      ${title ? `<p style="margin:0 0 12px;color:#6918dc;font-size:15px;font-weight:bold">${esc(title)}</p>` : ""}
      <p style="margin:0 0 22px;color:#241a33;font-size:15px;line-height:1.65">${esc(lead)} Set aside about 20 minutes.</p>
      <p style="margin:0 0 22px">${btn(`${siteUrl}/my-program/day/${day}`, `Open Day ${day}`)}</p>
      <p style="margin:0;color:#8c85a0;font-size:12px;line-height:1.6">
        Stuck on something? Reply to this email or call 1300 891 365.<br>
        Visgrow · Adelaide, South Australia
      </p>
    </div>`;

  const result = await resend.emails.send({
    from,
    replyTo,
    to: email,
    subject: last ? "Day 14: your final day" : `Day ${day} of your Accelerator is open`,
    html,
  });
  if (result.error) throw new Error(String(result.error.message ?? result.error));
  return { sent: true as const };
}

/**
 * A nudge to a student who has stopped.
 *
 * Deliberately warm and low-pressure. Someone who has stalled usually feels
 * bad about it already; a guilt-trip makes them avoid the program entirely.
 */
export async function sendStudentNudge({
  name,
  email,
  daysQuiet,
  nextDay,
}: {
  name: string;
  email: string;
  daysQuiet: number;
  nextDay: number | null;
}) {
  if (!resend) return { skipped: true as const };

  const html = `
    <div style="max-width:520px;margin:0 auto;font-family:system-ui,sans-serif">
      <div style="height:5px;background:linear-gradient(90deg,#6918dc,#b625b9,#e94b6c,#f6a83d);border-radius:4px"></div>
      <h2 style="margin:22px 0 10px;color:#241a33;font-size:21px">Still with us, ${esc(name.split(" ")[0])}?</h2>
      <p style="margin:0 0 14px;color:#241a33;font-size:15px;line-height:1.65">
        It's been ${daysQuiet} days. No judgement — life gets in the way, and
        the program waits for you.
      </p>
      ${
        nextDay
          ? `<p style="margin:0 0 18px;color:#5c5470;font-size:14.5px;line-height:1.65">
               Day ${nextDay} is sitting there ready whenever you are. Twenty
               minutes is enough to get moving again.
             </p>`
          : ""
      }
      <p style="margin:0 0 22px">
        ${btn(`${siteUrl}/sign-in`, `Pick up where I left off`)}
      </p>
      <p style="margin:0;color:#5c5470;font-size:13px;line-height:1.6">
        Stuck on something specific? Reply to this, or call 1300 891 365.
        That's what the coaching is for.
      </p>
    </div>`;

  return resend.emails.send({
    from,
    to: email,
    subject: `Your Accelerator is waiting, ${name.split(" ")[0]}`,
    html,
    replyTo,
  });
}

/**
 * Fire both emails. Never throws: a mail outage must not lose a lead,
 * because the enquiry is already safe in the database by this point.
 */
export async function sendEnquiryEmails(e: EnquiryPayload) {
  if (!resend) {
    console.warn("[visgrow:email] RESEND_API_KEY not set — skipping emails.");
    return;
  }
  const results = await Promise.allSettled([notifyTeam(e), confirmToLead(e)]);
  results.forEach((r, i) => {
    if (r.status === "rejected") {
      console.error(
        `[visgrow:email] ${i === 0 ? "team notification" : "lead confirmation"} failed:`,
        r.reason,
      );
    }
  });
}
