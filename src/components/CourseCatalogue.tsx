"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BUNDLE_BUY, BUNDLE_FREE, priceBundle, untilNextFree } from "@/lib/bundle";

export type CatalogueCourse = {
  slug: string;
  title: string;
  tagline: string;
  free: boolean;
  ready: boolean;
  cents: number | null;
  duration: string;
  lessons: number;
};

const money = (cents: number) =>
  new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD", maximumFractionDigits: 0 }).format(
    cents / 100,
  );

/**
 * The course catalogue with a basket. Choosing paid courses shows the bundle
 * saving as they go; the real total is recalculated on the server at checkout.
 */
export default function CourseCatalogue({ courses }: { courses: CatalogueCourse[] }) {
  const [picked, setPicked] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [agreed, setAgreed] = useState(false);
  // Set when they press Pay without ticking the box, so the box can stand out.
  const [needsAgree, setNeedsAgree] = useState(false);

  const chosen = useMemo(
    () => courses.filter((c) => picked.includes(c.slug) && c.cents),
    [courses, picked],
  );
  const offer = priceBundle(chosen.map((c) => ({ key: c.slug, cents: c.cents as number })));

  const toggle = (slug: string) =>
    setPicked((p) => (p.includes(slug) ? p.filter((s) => s !== slug) : [...p, slug]));

  const checkout = async () => {
    if (!agreed) {
      setNeedsAgree(true);
      setError("Tick the box below to agree to the Terms and Refund Policy, then press Pay again.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseSlugs: chosen.map((c) => c.slug), agreedToTerms: true }),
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

  const next = untilNextFree(chosen.length);

  const q = query.trim().toLowerCase();
  const shown = q
    ? courses.filter((c) => `${c.title} ${c.tagline}`.toLowerCase().includes(q))
    : courses;

  return (
    <div>
      <div className="mb-8">
        <label htmlFor="course-search" className="sr-only">Search courses</label>
        <input
          id="course-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search courses, e.g. interview, resume, teamwork"
          className="w-full max-w-[520px] rounded-full border-[1.5px] border-[var(--color-line)] bg-white px-6 py-3.5 text-[14.5px] outline-none transition-colors focus:border-brand-purple"
        />
      </div>

      {shown.length === 0 && (
        <p className="rounded-[16px] bg-white p-8 text-center text-[14.5px] text-brand-sub">
          No course matches &ldquo;{query}&rdquo;. Try a different word, or{" "}
          <Link href="/contact" className="font-bold text-brand-purple underline">tell us what you need</Link>.
        </p>
      )}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((c) => {
          const on = picked.includes(c.slug);
          const isFree = offer.free.has(c.slug);
          return (
            <article
              key={c.slug}
              className={`flex flex-col rounded-[20px] border-2 bg-white p-7 transition-all ${
                on ? "border-brand-purple shadow-[0_14px_36px_rgba(105,24,220,0.18)]" : "border-[var(--color-line)]"
              }`}
            >
              <span
                className={`mb-4 inline-block self-start rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider ${
                  c.free ? "bg-[#e8f8f0] text-[#13804f]" : "bg-brand-lavender text-brand-purple"
                }`}
              >
                {c.free ? "Free" : c.cents ? money(c.cents) : "Course"}
                {isFree ? " · free in your bundle" : ""}
              </span>
              <h3 className="mb-2 text-[21px] leading-snug text-[var(--color-ink)]">{c.title}</h3>
              {c.tagline && <p className="mb-4 text-[14px] leading-[1.6] text-brand-sub">{c.tagline}</p>}
              <p className="mb-5 mt-auto text-[12.5px] font-semibold text-brand-sub">
                {c.duration || (c.free ? "Self-paced" : "Self-paced · task · quiz · certificate")}
              </p>

              <div className="flex flex-col gap-2.5">
                {!c.free && c.cents && c.ready && (
                  <button
                    type="button"
                    onClick={() => toggle(c.slug)}
                    aria-pressed={on}
                    className={`rounded-[10px] py-3.5 text-center text-[13.5px] font-extrabold transition-colors ${
                      on
                        ? "bg-brand-purple text-white"
                        : "bg-brand-gradient text-white hover:opacity-90"
                    }`}
                  >
                    {on ? "✓ Added. Tap to remove" : "Add to my order"}
                  </button>
                )}
                {!c.free && !c.ready && (
                  <Link
                    href={`/contact?course=${encodeURIComponent(c.title)}`}
                    className="rounded-[10px] bg-[#fff4e5] py-3.5 text-center text-[13px] font-extrabold text-[#a15c00] transition-colors hover:bg-[#ffe9c7]"
                  >
                    Coming soon · Tell me when it&apos;s ready
                  </Link>
                )}
                <Link
                  href={`/academy/courses/${c.slug}`}
                  className="rounded-[10px] bg-brand-lavender py-3 text-center text-[13.5px] font-extrabold text-brand-purple transition-colors hover:bg-brand-purple hover:text-white"
                >
                  {c.free ? "Start free →" : "See the details →"}
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      {chosen.length > 0 && (
        <div className="sticky bottom-4 z-40 mx-auto mt-10 max-w-[820px] rounded-[18px] border-2 border-brand-purple bg-white p-5 shadow-[0_20px_50px_rgba(36,26,51,0.22)]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-[15px] font-extrabold text-[var(--color-ink)]">
                {chosen.length} course{chosen.length === 1 ? "" : "s"} · {money(offer.total)}
                {offer.saving > 0 && (
                  <span className="ml-2 text-[13px] font-bold text-[#13804f]">
                    You save {money(offer.saving)}
                  </span>
                )}
              </p>
              <p className="mt-0.5 text-[12.5px] text-brand-sub">
                {offer.saving > 0
                  ? `Bundle offer applied: buy ${BUNDLE_BUY}, get ${BUNDLE_FREE} free.`
                  : `Add ${next} more and the cheapest ${BUNDLE_FREE === 1 ? "one is" : `${BUNDLE_FREE} are`} free (buy ${BUNDLE_BUY}, get ${BUNDLE_FREE} free).`}
              </p>
            </div>
            <button
              onClick={checkout}
              disabled={busy}
              className="rounded-full bg-brand-gradient px-8 py-3.5 text-[14.5px] font-extrabold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {busy ? "Taking you to checkout…" : "Pay securely →"}
            </button>
          </div>
          {error && (
            <p className="mt-3 rounded-[10px] bg-[#fff5f7] p-3 text-[13px] font-semibold text-brand-pink">{error}</p>
          )}
          <label
            className={`mt-3 flex cursor-pointer items-start gap-2.5 rounded-[10px] p-2 text-[12.5px] leading-snug text-[var(--color-ink)] transition-colors ${
              needsAgree && !agreed ? "bg-[#fff5f7] ring-2 ring-brand-pink" : ""
            }`}
          >
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => {
                setAgreed(e.target.checked);
                setNeedsAgree(false);
                setError("");
              }}
              className="mt-0.5 h-4 w-4 shrink-0 accent-[#6918dc]"
            />
            <span>
              I agree to the{" "}
              <Link href="/terms-of-use" target="_blank" className="font-semibold text-brand-purple underline underline-offset-2">Terms</Link>{" "}
              and{" "}
              <Link href="/refund-policy" target="_blank" className="font-semibold text-brand-purple underline underline-offset-2">Refund Policy</Link>.
              Secure payment by Stripe. Your tax invoice is emailed straight away.
            </span>
          </label>
        </div>
      )}
    </div>
  );
}
