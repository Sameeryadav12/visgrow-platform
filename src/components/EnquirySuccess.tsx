/**
 * Shown on screen after an enquiry has genuinely been received.
 * (The website sends the visitor no email; this is their confirmation.)
 */
export default function EnquirySuccess({ dark = false }: { dark?: boolean } = {}) {
  return (
    <div
      role="status"
      className={`rounded-[20px] p-9 text-center shadow-[0_20px_50px_rgba(105,24,220,0.15)] ${
        dark ? "bg-white/95" : "bg-white"
      }`}
    >
      <div
        className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-brand-gradient text-[24px] text-white"
        aria-hidden="true"
      >
        ✓
      </div>
      <h3 className="mb-3 text-[26px] text-[var(--color-ink)]">You&apos;re one step closer! 🚀</h3>
      <p className="mx-auto mb-3 max-w-[440px] text-[14.5px] leading-relaxed text-brand-sub">
        Thanks for reaching out to Visgrow! Your message has landed safely with our team, and
        we&apos;re excited to connect with you.
      </p>
      <p className="mx-auto max-w-[440px] text-[14.5px] leading-relaxed text-brand-sub">
        We&apos;ll aim to be in touch within 24 hours. If you haven&apos;t heard from us by then,
        give us a call on{" "}
        <a href="tel:1300891365" className="font-extrabold text-brand-purple underline underline-offset-2">
          1300 891 365
        </a>{" "}
        — we&apos;d love to chat and help you take your next step!
      </p>
    </div>
  );
}
