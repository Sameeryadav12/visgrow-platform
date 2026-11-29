"use client";

import { useState } from "react";

const fieldBase =
  "w-full rounded-[10px] border-[1.5px] border-[var(--color-line)] bg-white px-3.5 py-3 text-[14px] text-[var(--color-ink)] outline-none transition-colors focus:border-brand-purple";

/**
 * Sign-up for a free short course: a name and an email, and a sign-in link
 * arrives in their inbox. Nothing to pay and no password to make.
 */
export default function FreeCourseForm({ courseSlug }: { courseSlug: string }) {
  const [status, setStatus] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    if (!name || !email) {
      setStatus("error");
      setMessage("Enter your name and email.");
      return;
    }
    setStatus("busy");
    setMessage("");
    try {
      const res = await fetch("/api/courses/enrol", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseSlug, name, email }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus("error");
        setMessage(body.error || "We couldn't sign you up. Please try again.");
        return;
      }
      setStatus("done");
    } catch {
      setStatus("error");
      setMessage("We couldn't reach the server. Check your connection and try again.");
    }
  };

  if (status === "done") {
    return (
      <div className="rounded-[14px] bg-white p-6 text-center" role="status">
        <p className="mb-1 text-[17px] font-extrabold text-[var(--color-ink)]">
          Check your email.
        </p>
        <p className="text-[14px] leading-relaxed text-brand-sub">
          We&apos;ve sent you a link that opens your course. It works once and
          lasts 30 minutes. Nothing after a minute or two? Check your spam
          folder.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="rounded-[14px] bg-white p-6">
      <div className="grid gap-3.5 sm:grid-cols-2">
        <div>
          <label htmlFor="fc-name" className="mb-1.5 block text-[13px] font-bold text-[var(--color-ink)]">
            Your name
          </label>
          <input id="fc-name" name="name" autoComplete="name" className={fieldBase} />
        </div>
        <div>
          <label htmlFor="fc-email" className="mb-1.5 block text-[13px] font-bold text-[var(--color-ink)]">
            Your email
          </label>
          <input id="fc-email" name="email" type="email" autoComplete="email" className={fieldBase} />
        </div>
      </div>
      <button
        type="submit"
        disabled={status === "busy"}
        className="mt-4 w-full rounded-[10px] bg-brand-gradient py-3.5 text-[14.5px] font-extrabold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {status === "busy" ? "Signing you up…" : "Get this course free"}
      </button>
      {status === "error" && (
        <p className="mt-3 rounded-[10px] bg-[#fff5f7] p-3 text-[13px] font-semibold text-brand-pink" role="alert">
          {message}
        </p>
      )}
      <p className="mt-3 text-[12px] leading-relaxed text-brand-sub">
        We&apos;ll email you a sign-in link. See our{" "}
        <a href="/privacy-policy" className="underline underline-offset-2">Privacy Policy</a>.
      </p>
    </form>
  );
}
