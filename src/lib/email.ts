import { Resend } from "resend";

/**
 * The ONLY email this website sends: an internal enquiry notification.
 *
 *   To:       admin@visgrow.com.au
 *   Cc:       the Zoho CRM email parser, which turns each message into a lead
 *   Reply-To: the person who enquired, so replying goes straight to them
 *
 * Nothing is ever sent to the visitor. Their follow-up is handled by the team
 * in Zoho.
 *
 * The body is deliberately plain "Label: value" lines. The Zoho parser works by
 * matching those labels, so keep them exactly as they are. Changing a label
 * means updating the parser template in Zoho too.
 */

const apiKey = process.env.RESEND_API_KEY;
// Fixed on purpose. The Zoho parser only accepts mail from admin@visgrow.com.au,
// so a stray EMAIL_FROM / ENQUIRY_* value in the host settings must never change these.
const from = "Visgrow <admin@visgrow.com.au>";

// Agreed with the client. These are the live values.
const TO = "admin@visgrow.com.au";
const CC = "0w38vzq@parser.zohocrm.com";

const resend = apiKey ? new Resend(apiKey) : null;

export type Lead = {
  /** Which form it came from, e.g. "Contact form", "Free Masterclass". */
  form: string;
  /** The page the visitor was on, e.g. "/contact". */
  page: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  organisation?: string;
  service?: string;
  message?: string;
  marketingConsent: boolean;
};

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** One line, no line breaks: stops anything being smuggled into a header. */
const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ").trim();

/** Australian Eastern time, which is what the team works in. */
const stamp = () =>
  new Date().toLocaleString("en-AU", {
    timeZone: "Australia/Adelaide",
    dateStyle: "medium",
    timeStyle: "short",
  }) + " (Adelaide)";

export function leadFields(l: Lead): [string, string][] {
  return [
    ["First Name", l.firstName],
    ["Last Name", l.lastName],
    ["Email", l.email],
    ["Phone", l.phone ?? ""],
    ["Organisation", l.organisation ?? ""],
    ["Service of Interest", l.service ?? ""],
    ["Message", l.message ?? ""],
    ["Source Form", l.form],
    ["Source Page", l.page],
    ["Marketing Consent", l.marketingConsent ? "Yes" : "No"],
    ["Submitted", stamp()],
  ];
}

export function renderLeadText(l: Lead): string {
  return [
    "New website enquiry",
    "",
    ...leadFields(l).map(([k, v]) => `${k}: ${v}`),
  ].join("\n");
}

export function renderLeadHtml(l: Lead): string {
  const lines = leadFields(l)
    .map(
      ([k, v]) =>
        `<p style="margin:0 0 8px;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#241a33"><b>${esc(k)}:</b> ${esc(v).replace(/\n/g, "<br>")}</p>`,
    )
    .join("");
  return `<div style="font-family:Arial,Helvetica,sans-serif;max-width:600px">
<p style="margin:0 0 14px;font-size:16px;font-weight:bold;color:#241a33">New website enquiry</p>
${lines}
</div>`;
}

/**
 * Sends the internal notification. THROWS if it cannot be delivered, so the
 * visitor is told to try again instead of seeing a false "success".
 */
export async function sendLeadNotification(lead: Lead): Promise<void> {
  const subjectName = oneLine(`${lead.firstName} ${lead.lastName}`);
  const subject = oneLine(`New Website Enquiry - ${lead.form} - ${subjectName}`);

  if (!resend) {
    // Local development without a mail key: show it in the terminal.
    if (process.env.NODE_ENV !== "production") {
      console.log(`[visgrow:email] (not sent, no RESEND_API_KEY)\nTo: ${TO}\nCc: ${CC}\nSubject: ${subject}\n\n${renderLeadText(lead)}`);
      return;
    }
    throw new Error("RESEND_API_KEY is not set");
  }

  const { data, error } = await resend.emails.send({
    from,
    to: [TO],
    cc: CC ? [CC] : undefined,
    replyTo: lead.email,
    subject,
    text: renderLeadText(lead),
    html: renderLeadHtml(lead),
  });
  if (error) throw new Error(`${error.name}: ${error.message}`);
  console.log(`[visgrow:email] sent id=${data?.id} to=${TO} cc=${CC} from=${from}`);
}
