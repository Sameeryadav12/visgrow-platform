"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/** The "mark this done" box at the bottom of an Academy module or course lesson. */
export default function LearnComplete({
  area,
  courseSlug,
  number,
  noun,
  initiallyDone,
  nextHref,
  nextLabel,
  locked = false,
  lockedMessage,
}: {
  area: "academy" | "course";
  courseSlug?: string;
  number: number;
  noun: string;
  initiallyDone: boolean;
  nextHref?: string;
  nextLabel?: string;
  /** True when a quiz must be passed first. */
  locked?: boolean;
  lockedMessage?: string;
}) {
  const router = useRouter();
  const [done, setDone] = useState(initiallyDone);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  const toggle = async () => {
    const next = !done;
    setSaving(true);
    setFailed(false);
    setDone(next);
    try {
      const res = await fetch("/api/lms/learn-progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ area, courseSlug, number, done: next }),
      });
      if (!res.ok) throw new Error();
      router.refresh();
    } catch {
      setDone(!next);
      setFailed(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="mt-8 rounded-[18px] bg-white p-7 text-center lg:p-8">
      {done ? (
        <>
          <div
            aria-hidden="true"
            className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#1cae6f] text-[26px] text-white"
          >
            ✓
          </div>
          <h2 className="mb-2 text-[22px] text-[var(--color-ink)]">
            {noun} {number} done.
          </h2>
          {nextHref && (
            <a
              href={nextHref}
              className="mb-5 inline-block rounded-full bg-brand-gradient px-7 py-3 text-[14.5px] font-extrabold text-white"
            >
              {nextLabel ?? "Next"} →
            </a>
          )}
          <div>
            <button
              onClick={toggle}
              disabled={saving}
              className="text-[13px] font-semibold text-brand-sub underline underline-offset-2 disabled:opacity-60"
            >
              Actually, I haven&apos;t finished this
            </button>
          </div>
        </>
      ) : (
        <>
          <h2 className="mb-2 text-[22px] text-[var(--color-ink)]">Finished this one?</h2>
          <p className="mb-6 text-[14.5px] leading-relaxed text-brand-sub">
            Tick it once you&apos;ve watched it and done the task, so you can see how far you&apos;ve come.
          </p>
          <button
            onClick={toggle}
            disabled={saving || locked}
            className="rounded-full bg-brand-gradient px-8 py-3.5 text-[15px] font-extrabold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {saving ? "Saving…" : `Mark ${noun.toLowerCase()} ${number} complete`}
          </button>
        </>
      )}
      {locked && !done && (
        <p className="mt-4 text-[13px] font-semibold text-brand-sub">
          {lockedMessage ?? "Pass the quiz above to finish this lesson."}
        </p>
      )}
      {failed && (
        <p className="mt-4 text-[13px] font-semibold text-brand-pink">
          Couldn&apos;t save that. Check your connection and try again.
        </p>
      )}
    </section>
  );
}
