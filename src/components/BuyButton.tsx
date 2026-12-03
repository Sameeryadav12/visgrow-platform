"use client";

import { useState } from "react";

/**
 * Sends someone to Stripe Checkout.
 *
 * The price isn't passed from here — the server reads it from the CMS. If the
 * amount travelled with the request, anyone could edit it and pay $1.
 */
export default function BuyButton({
  programSlug,
  courseSlug,
  label = "Pay and start now",
  price,
  className = "",
  variant = "block",
}: {
  /** Buy a program. Give this or courseSlug, not both. */
  programSlug?: string;
  /** Buy a short course. */
  courseSlug?: string;
  label?: string;
  price?: string | null;
  className?: string;
  /** "block" for a pricing card; "onDark" to sit in a gradient CTA row. */
  variant?: "block" | "onDark";
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [agreed, setAgreed] = useState(false);

  const go = async () => {
    if (!agreed) {
      setError("Please tick the box to agree to the Terms and Refund Policy first.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...(courseSlug ? { courseSlug } : { programSlug }), agreedToTerms: true }),
      });
      const data = await res.json();

      if (!res.ok || !data.url) {
        setError(data.error || "We couldn't start the payment. Please try again.");
        setBusy(false);
        return;
      }
      window.location.href = data.url;
    } catch {
      setError("We couldn't reach the payment page. Check your connection and try again.");
      setBusy(false);
    }
  };

  const onDark = variant === "onDark";
  const text = busy
    ? "Taking you to checkout…"
    : price
      ? `${label} — ${price}`
      : label;

  if (onDark) {
    return (
      <div className={className}>
        <label className="mb-3 flex max-w-[340px] cursor-pointer items-start gap-2.5 text-left text-[12.5px] leading-snug text-white/90">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => {
              setAgreed(e.target.checked);
              setError("");
            }}
            className="mt-0.5 h-4 w-4 shrink-0 accent-[#f6a83d]"
          />
          <span>
            I agree to the{" "}
            <a href="/terms-of-use" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">Terms</a>{" "}
            and{" "}
            <a href="/refund-policy" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">Refund Policy</a>.
          </span>
        </label>
        <button
          onClick={go}
          disabled={busy || !agreed}
          className="rounded-xl bg-white px-9 py-4 text-[15px] font-extrabold text-brand-purple shadow-[0_16px_36px_rgba(0,0,0,0.3)] transition-transform hover:-translate-y-1 disabled:opacity-60"
        >
          {text}
        </button>
        {error && (
          <p className="mt-3 max-w-[320px] text-[12.5px] font-semibold text-white">
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className={className}>
      <label className="mb-3 flex cursor-pointer items-start gap-2.5 text-left text-[13px] leading-snug text-[var(--color-ink)]">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(e) => {
            setAgreed(e.target.checked);
            setError("");
          }}
          className="mt-0.5 h-4 w-4 shrink-0 accent-[#6918dc]"
        />
        <span>
          I agree to the{" "}
          <a href="/terms-of-use" target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-purple underline underline-offset-2">Terms</a>{" "}
          and{" "}
          <a href="/refund-policy" target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-purple underline underline-offset-2">Refund Policy</a>.
        </span>
      </label>
      <button
        onClick={go}
        disabled={busy || !agreed}
        className="w-full rounded-[10px] bg-brand-gradient py-4 text-[15px] font-extrabold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {text}
      </button>

      {error && (
        <p className="mt-3 rounded-[10px] bg-[#fff5f7] p-3 text-[13px] font-semibold text-brand-pink">
          {error}
        </p>
      )}

      <p className="mt-3 text-center text-[12px] leading-relaxed text-brand-sub">
        Secure payment by Stripe. We never see your card details.
      </p>
    </div>
  );
}
