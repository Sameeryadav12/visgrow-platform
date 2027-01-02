"use client";

import { useRef, useState } from "react";
import EnquirySuccess from "@/components/EnquirySuccess";
import { EMAIL_RE, postEnquiry } from "@/lib/enquiry-client";

const fieldBase =
  "w-full rounded-[10px] border-[1.5px] border-[var(--color-line)] bg-white px-3.5 py-3 text-[14px] text-[var(--color-ink)] outline-none transition-colors focus:border-brand-purple";

export default function PartnerEnquiryForm({
  audience,
  interests,
  messageLabel = "Tell us about your team",
  messagePlaceholder = "Team size, roles, and what you'd like to see change…",
  formName,
}: {
  audience: "Employer" | "Education Partner";
  interests: string[];
  messageLabel?: string;
  messagePlaceholder?: string;
  /** Which form this is, so the team can see where a lead came from. */
  formName?: string;
}) {
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const startedAt = useRef(Date.now());
  const sending = useRef(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending.current) return;
    const data = new FormData(e.currentTarget);

    const name = String(data.get("name") ?? "").trim();
    const organisation = String(data.get("organisation") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const interest = String(data.get("interest") ?? "").trim();

    const next: Record<string, string> = {};
    if (!name) next.name = "Enter your name";
    if (!organisation) next.organisation = "Enter your organisation";
    if (!EMAIL_RE.test(email)) next.email = "Enter a valid work email";
    if (!interest) next.interest = "Choose what you're interested in";
    setErrors(next);
    if (Object.keys(next).length) return;

    sending.current = true;
    setStatus("submitting");
    setErrorMsg("");
    const result = await postEnquiry({
      form: formName ?? `${audience} enquiry form`,
      name,
      organisation,
      email,
      phone: String(data.get("phone") ?? "").trim(),
      audience: audience === "Employer" ? "employer" : "education",
      service: interest,
      message: String(data.get("message") ?? ""),
      marketingConsent: data.get("marketing") === "on",
      website: String(data.get("hp_extra_note") ?? ""),
      startedAt: startedAt.current,
    });

    if (result.ok) {
      setStatus("done");
    } else {
      setErrorMsg(result.error);
      setStatus("error");
      sending.current = false;
    }
  };

  if (status === "done") return <EnquirySuccess />;

  return (
    <form
      onSubmit={submit}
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
          <label htmlFor="pe-name" className="mb-1.5 block text-[13px] font-bold">Your name</label>
          <input id="pe-name" name="name" autoComplete="name" className={fieldBase} />
          {errors.name && <p className="mt-1.5 text-[12.5px] font-semibold text-brand-pink">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor="pe-org" className="mb-1.5 block text-[13px] font-bold">Organisation</label>
          <input id="pe-org" name="organisation" autoComplete="organization" className={fieldBase} />
          {errors.organisation && <p className="mt-1.5 text-[12.5px] font-semibold text-brand-pink">{errors.organisation}</p>}
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="pe-email" className="mb-1.5 block text-[13px] font-bold">Work email</label>
          <input id="pe-email" name="email" type="email" autoComplete="email" className={fieldBase} />
          {errors.email && <p className="mt-1.5 text-[12.5px] font-semibold text-brand-pink">{errors.email}</p>}
        </div>
        <div>
          <label htmlFor="pe-phone" className="mb-1.5 block text-[13px] font-bold">
            Phone <span className="font-medium text-brand-sub">(optional)</span>
          </label>
          <input id="pe-phone" name="phone" type="tel" autoComplete="tel" className={fieldBase} />
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor="pe-interest" className="mb-1.5 block text-[13px] font-bold">
          What are you interested in?
        </label>
        <select id="pe-interest" name="interest" defaultValue="" className={fieldBase}>
          <option value="" disabled>Choose one…</option>
          {interests.map((i) => (
            <option key={i} value={i}>{i}</option>
          ))}
        </select>
        {errors.interest && <p className="mt-1.5 text-[12.5px] font-semibold text-brand-pink">{errors.interest}</p>}
      </div>

      <div className="mt-4">
        <label htmlFor="pe-msg" className="mb-1.5 block text-[13px] font-bold">
          {messageLabel} <span className="font-medium text-brand-sub">(optional)</span>
        </label>
        <textarea
          id="pe-msg"
          name="message"
          rows={4}
          maxLength={4000}
          className={`${fieldBase} resize-y`}
          placeholder={messagePlaceholder}
        />
      </div>

      <label className="mt-5 flex cursor-pointer items-start gap-3 py-1 text-[13.5px] leading-relaxed text-brand-sub">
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
      <p className="mt-2 text-[12px] leading-relaxed text-brand-sub">
        By sending this you agree we may contact you about your enquiry. See our{" "}
        <a href="/privacy-policy" className="font-semibold text-brand-purple underline underline-offset-2">
          Privacy Policy
        </a>
        .
      </p>

      {status === "error" && (
        <p role="alert" className="mt-4 rounded-[10px] bg-[#fff5f7] p-3.5 text-[13px] font-semibold text-brand-pink">
          {errorMsg}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "submitting"}
        className="mt-6 w-full rounded-[10px] bg-brand-gradient py-4 text-[15px] font-extrabold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {status === "submitting" ? "Sending…" : "Start the conversation"}
      </button>

      <p className="mt-3.5 text-center text-[12px] text-brand-sub">
        We aim to reply within 24 hours. No obligation.
      </p>
    </form>
  );
}
