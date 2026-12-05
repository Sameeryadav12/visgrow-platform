"use client";

import { useState } from "react";

/**
 * One click to email themselves a sign-in link, for the thank-you page. The
 * email comes from the payment, so there is nothing to type.
 */
export default function SendLinkButton({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "busy" | "sent" | "error">("idle");

  const send = async () => {
    setState("busy");
    try {
      const res = await fetch("/api/lms/request-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      setState(res.ok ? "sent" : "error");
    } catch {
      setState("error");
    }
  };

  if (state === "sent") {
    return (
      <p className="rounded-[12px] bg-[#e8f8f0] px-5 py-3.5 text-[14px] font-semibold text-[#13804f]">
        Sent. Check {email} for your sign-in link.
      </p>
    );
  }

  return (
    <div>
      <button
        onClick={send}
        disabled={state === "busy"}
        className="rounded-full bg-brand-gradient px-7 py-3.5 text-[14.5px] font-extrabold text-white disabled:opacity-60"
      >
        {state === "busy" ? "Sending…" : "Email me my sign-in link"}
      </button>
      {state === "error" && (
        <p className="mt-2 text-[13px] font-semibold text-brand-pink">
          Couldn&apos;t send that just now. Try again in a minute.
        </p>
      )}
    </div>
  );
}
