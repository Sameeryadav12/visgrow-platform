"use client";

import { useRef, useState } from "react";
import EnquirySuccess from "@/components/EnquirySuccess";
import { EMAIL_RE, postEnquiry } from "@/lib/enquiry-client";

type Status = "idle" | "submitting" | "success" | "error";

/** The services we currently offer. Nothing else belongs in this list. */
export const ENQUIRY_SERVICES = [
  "Career Strategy & Gap Analysis",
  "Career Coaching",
  "Visgrow-Hosted Internship",
  "Academy Workshops & Skills Development",
  "Not sure yet — I'd like to chat",
];

const fieldBase =
  "w-full rounded-[10px] border-[1.5px] border-[var(--color-line)] bg-white px-3.5 py-3 text-[14px] text-[var(--color-ink)] outline-none transition-colors focus:border-brand-purple";

export default function EnquiryForm({
  defaultType,
  defaultMessage,
  formName = "Contact form",
}: {
  defaultType?: string;
  defaultMessage?: string;
  /** Which form this is, so the team can see where a lead came from. */
  formName?: string;
} = {}) {
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [type, setType] = useState(
    defaultType && ENQUIRY_SERVICES.includes(defaultType) ? defaultType : "",
  );
  const startedAt = useRef(Date.now());
  const sending = useRef(false);

  const phoneRequired = /internship/i.test(type);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending.current) return; // a second tap must not send a second copy
    const data = new FormData(e.currentTarget);

    const firstName = String(data.get("firstName") ?? "").trim();
    const lastName = String(data.get("lastName") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();

    const next: Record<string, string> = {};
    if (!firstName) next.firstName = "Enter your first name";
    if (!lastName) next.lastName = "Enter your last name";
    if (!email) next.email = "Enter your email";
    else if (!EMAIL_RE.test(email)) next.email = "Enter a valid email address";
    if (phoneRequired && !phone) next.phone = "Add a contact number so we can call you";
    if (!type) next.enquiryType = "Choose what you're interested in";
    if (!data.get("consent")) next.consent = "Please accept before submitting";

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    sending.current = true;
    setStatus("submitting");
    setErrorMsg("");
    const result = await postEnquiry({
      form: formName,
      firstName,
      lastName,
      email,
      phone,
      service: type,
      audience: "student",
      message: [
        String(data.get("message") ?? "").trim(),
        String(data.get("fieldOfStudy") ?? "").trim() &&
          `Field of study: ${String(data.get("fieldOfStudy")).trim()}`,
      ]
        .filter(Boolean)
        .join("\n\n"),
      marketingConsent: data.get("marketing") === "on",
      website: String(data.get("hp_extra_note") ?? ""),
      startedAt: startedAt.current,
    });

    if (result.ok) {
      setStatus("success");
    } else {
      setErrorMsg(result.error);
      setStatus("error");
      sending.current = false;
    }
  };

  if (status === "success") return <EnquirySuccess />;

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-[20px] bg-white p-8 text-[var(--color-ink)] shadow-[0_20px_50px_rgba(105,24,220,0.15)] lg:p-9"
    >
      {/* Spam trap: invisible to people, tempting to bots. */}
      <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", height: 0, overflow: "hidden" }}>
        <label>
          Website
          <input name="hp_extra_note" tabIndex={-1} autoComplete="off" data-lpignore="true" data-form-type="other" />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="firstName" className="mb-1.5 block text-[13px] font-bold">
            First name
          </label>
          <input id="firstName" name="firstName" className={fieldBase} autoComplete="given-name" />
          {errors.firstName && (
            <p className="mt-1.5 text-[12.5px] font-semibold text-brand-pink">{errors.firstName}</p>
          )}
        </div>
        <div>
          <label htmlFor="lastName" className="mb-1.5 block text-[13px] font-bold">
            Last name
          </label>
          <input id="lastName" name="lastName" className={fieldBase} autoComplete="family-name" />
          {errors.lastName && (
            <p className="mt-1.5 text-[12.5px] font-semibold text-brand-pink">{errors.lastName}</p>
          )}
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor="email" className="mb-1.5 block text-[13px] font-bold">
          Email
        </label>
        <input id="email" name="email" type="email" className={fieldBase} autoComplete="email" />
        {errors.email && (
          <p className="mt-1.5 text-[12.5px] font-semibold text-brand-pink">{errors.email}</p>
        )}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="phone" className="mb-1.5 block text-[13px] font-bold">
            Phone{" "}
            <span className="font-medium text-brand-sub">
              {phoneRequired ? "(so we can call you)" : "(optional)"}
            </span>
          </label>
          <input id="phone" name="phone" type="tel" className={fieldBase} autoComplete="tel" />
          {errors.phone && (
            <p className="mt-1.5 text-[12.5px] font-semibold text-brand-pink">{errors.phone}</p>
          )}
        </div>
        <div>
          <label htmlFor="fieldOfStudy" className="mb-1.5 block text-[13px] font-bold">
            Field of study <span className="font-medium text-brand-sub">(optional)</span>
          </label>
          <input id="fieldOfStudy" name="fieldOfStudy" className={fieldBase} />
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor="enquiryType" className="mb-1.5 block text-[13px] font-bold">
          What are you interested in?
        </label>
        <select
          id="enquiryType"
          name="enquiryType"
          className={fieldBase}
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          <option value="" disabled>
            Choose one…
          </option>
          {ENQUIRY_SERVICES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        {errors.enquiryType && (
          <p className="mt-1.5 text-[12.5px] font-semibold text-brand-pink">{errors.enquiryType}</p>
        )}
      </div>

      <div className="mt-4">
        <label htmlFor="message" className="mb-1.5 block text-[13px] font-bold">
          Where are you stuck? <span className="font-medium text-brand-sub">(optional)</span>
        </label>
        <textarea
          id="message"
          name="message"
          defaultValue={defaultMessage}
          rows={4}
          maxLength={4000}
          className={`${fieldBase} resize-y`}
          placeholder="Tell us what's been happening with your job search…"
        />
      </div>

      <label className="mt-5 flex cursor-pointer items-start gap-3 py-1 text-[13.5px] leading-relaxed text-brand-sub">
        <input
          type="checkbox"
          name="consent"
          className="mt-px h-[22px] w-[22px] shrink-0 cursor-pointer accent-[var(--color-purple)]"
        />
        <span>
          I&apos;m happy for Visgrow to contact me about my enquiry. See our{" "}
          <a href="/privacy-policy" className="font-semibold text-brand-purple underline underline-offset-2">
            Privacy Policy
          </a>
          .
        </span>
      </label>
      {errors.consent && (
        <p className="mt-1.5 text-[12.5px] font-semibold text-brand-pink">{errors.consent}</p>
      )}

      <label className="mt-2 flex cursor-pointer items-start gap-3 py-1 text-[13.5px] leading-relaxed text-brand-sub">
        <input
          type="checkbox"
          name="marketing"
          className="mt-px h-[22px] w-[22px] shrink-0 cursor-pointer accent-[var(--color-purple)]"
        />
        <span>
          Keep me in the loop with career tips, upcoming workshops and opportunities from Visgrow{" "}
          <span className="font-medium">(optional)</span>.
        </span>
      </label>

      {status === "error" && (
        <p role="alert" className="mt-4 rounded-[10px] bg-[#fff5f7] p-3.5 text-[13px] font-semibold text-brand-pink">
          {errorMsg}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "submitting"}
        className="mt-6 w-full rounded-[10px] bg-brand-gradient py-4 text-[15px] font-extrabold text-white transition-opacity hover:opacity-92 disabled:opacity-60"
      >
        {status === "submitting" ? "Sending…" : "Send my enquiry"}
      </button>

      <p className="mt-3.5 text-center text-[12px] text-brand-sub">
        We aim to reply within 24 hours.
      </p>
    </form>
  );
}
