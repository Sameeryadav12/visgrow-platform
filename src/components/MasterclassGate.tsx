"use client";

import { useEffect, useRef, useState } from "react";
import { EMAIL_RE, postEnquiry } from "@/lib/enquiry-client";
import { masterclassChapters as fallbackChapters } from "@/lib/site-config";

const STORAGE_KEY = "visgrow:masterclass-unlocked";

function VideoPlayer({ youtubeId }: { youtubeId: string }) {
  if (!youtubeId) {
    return (
      <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-[18px] border-2 border-dashed border-brand-purple/40 bg-brand-lavender p-8 text-center">
        <span className="text-[30px]" aria-hidden="true">🎬</span>
        <p className="text-[16px] font-extrabold text-[var(--color-ink)]">
          Masterclass video goes here
        </p>
        <p className="max-w-[420px] text-[13.5px] leading-relaxed text-brand-sub">
          Upload the masterclass to YouTube as <strong>Unlisted</strong>, then
          paste the video ID into{" "}
          <strong>Admin → Site settings → Masterclass</strong> and it will
          appear here automatically.
        </p>
      </div>
    );
  }

  return (
    <div className="aspect-video w-full overflow-hidden rounded-[18px] bg-black">
      <iframe
        className="h-full w-full"
        src={`https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0&modestbranding=1`}
        title="Visgrow Masterclass — how to successfully land a job"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
}

export default function MasterclassGate({
  youtubeId = "",
  chapters,
  duration = "",
}: {
  youtubeId?: string;
  chapters?: string[];
  /** From Site settings. The badge used to hard-code a length nobody had
      confirmed, so editing it in the CMS changed the page but not the badge. */
  duration?: string;
} = {}) {
  // Chapters and the video ID come from Site settings in the admin; the
  // built-in list is the fallback so the page is never empty.
  const chapterList = chapters?.length ? chapters : fallbackChapters;
  const [unlocked, setUnlocked] = useState(false);
  const [ready, setReady] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY) === "1") setUnlocked(true);
    } catch {
      /* storage unavailable — visitor just sees the form */
    }
    setReady(true);
  }, []);

  const startedAt = useRef(Date.now());

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return; // ignore a second tap while the first is sending
    const data = new FormData(e.currentTarget);
    const firstName = String(data.get("firstName") ?? "").trim();
    const lastName = String(data.get("lastName") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();

    if (!firstName) return setError("Enter your first name");
    if (!EMAIL_RE.test(email)) return setError("Enter a valid email address");

    setError("");
    setSubmitting(true);

    const result = await postEnquiry({
      form: "Free Masterclass",
      firstName,
      lastName,
      email,
      audience: "student",
      service: "Free Masterclass",
      message: "Registered to watch the free masterclass.",
      marketingConsent: data.get("marketing") === "on",
      website: String(data.get("hp_extra_note") ?? ""),
      startedAt: startedAt.current,
    });

    if (!result.ok) {
      setError(result.error);
      setSubmitting(false);
      return;
    }

    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      /* ignore */
    }
    setUnlocked(true);
  };

  if (!ready) {
    return <div className="aspect-video w-full rounded-[18px] bg-brand-lavender" />;
  }

  if (unlocked) {
    return (
      <div>
        <VideoPlayer youtubeId={youtubeId} />
        <p className="mt-5 text-[13.5px] text-brand-sub">
          Watch it in your own time — you can come back to this page whenever
          you like and it&apos;ll still be here.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
      <div className="rounded-[20px] border-2 border-brand-purple bg-white p-8 shadow-[0_20px_50px_rgba(105,24,220,0.14)] lg:p-9">
        <span className="mb-4 inline-block rounded-full bg-brand-lavender px-3.5 py-1.5 text-[11.5px] font-extrabold uppercase tracking-[1.2px] text-brand-purple">
          {duration ? `Free · ${duration} · No payment` : "Free · No payment · No catch"}
        </span>
        <h2 className="mb-3 text-[26px] text-[var(--color-ink)]">
          Tell us where to send it, and it starts playing.
        </h2>
        <p className="mb-7 text-[14.5px] leading-[1.65] text-brand-sub">
          Pop in your details and the video plays right here on this page.
          You can come back to it whenever you like.
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", height: 0, overflow: "hidden" }}>
            <label>
              Website
              <input name="hp_extra_note" tabIndex={-1} autoComplete="off" data-lpignore="true" data-form-type="other" />
            </label>
          </div>
          <div className="mb-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="mc-first" className="mb-1.5 block text-[13px] font-bold text-[var(--color-ink)]">
                First name
              </label>
              <input
                id="mc-first"
                name="firstName"
                autoComplete="given-name"
                className="w-full rounded-[10px] border-[1.5px] border-[var(--color-line)] px-3.5 py-3 text-[14px] text-[var(--color-ink)] outline-none transition-colors focus:border-brand-purple"
              />
            </div>
            <div>
              <label htmlFor="mc-last" className="mb-1.5 block text-[13px] font-bold text-[var(--color-ink)]">
                Last name <span className="font-medium text-brand-sub">(optional)</span>
              </label>
              <input
                id="mc-last"
                name="lastName"
                autoComplete="family-name"
                className="w-full rounded-[10px] border-[1.5px] border-[var(--color-line)] px-3.5 py-3 text-[14px] text-[var(--color-ink)] outline-none transition-colors focus:border-brand-purple"
              />
            </div>
          </div>
          <div className="mb-4">
            <label htmlFor="mc-email" className="mb-1.5 block text-[13px] font-bold text-[var(--color-ink)]">
              Email
            </label>
            <input
              id="mc-email"
              name="email"
              type="email"
              autoComplete="email"
              className="w-full rounded-[10px] border-[1.5px] border-[var(--color-line)] px-3.5 py-3 text-[14px] text-[var(--color-ink)] outline-none transition-colors focus:border-brand-purple"
            />
          </div>
          <label className="mb-5 flex cursor-pointer items-start gap-3 text-[13px] leading-relaxed text-brand-sub">
            <input
              type="checkbox"
              name="marketing"
              className="mt-px h-[20px] w-[20px] shrink-0 cursor-pointer accent-[var(--color-purple)]"
            />
            <span>Keep me in the loop with career tips, upcoming workshops and opportunities from Visgrow.</span>
          </label>

          {error && (
            <p className="mb-4 text-[12.5px] font-semibold text-brand-pink">{error}</p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-[10px] bg-brand-gradient py-4 text-[15px] font-extrabold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {submitting ? "One moment…" : "Watch the masterclass now →"}
          </button>

          <p className="mt-3.5 text-center text-[12px] text-brand-sub">
            No payment, no obligation. See our <a href="/privacy-policy" className="font-semibold text-brand-purple underline underline-offset-2">Privacy Policy</a>.
          </p>
        </form>
      </div>

      <div>
        <h3 className="mb-5 text-[21px] text-[var(--color-ink)]">
          What&apos;s covered
        </h3>
        <ul className="flex flex-col gap-3">
          {chapterList.map((c) => (
            <li key={c} className="flex items-start gap-3 text-[14.5px] leading-snug text-brand-sub">
              <span className="mt-0.5 font-black text-[#1cae6f]" aria-hidden="true">✓</span>
              {c}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
