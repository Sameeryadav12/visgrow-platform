"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

/** Edit your own name (it prints on certificates) and phone number. */
export default function ProfileForm({ name, phone }: { name: string; phone: string }) {
  const router = useRouter();
  const [n, setN] = useState(name);
  const [p, setP] = useState(phone);
  const [state, setState] = useState<"idle" | "busy" | "saved" | "error">("idle");
  const [msg, setMsg] = useState("");

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("busy");
    setMsg("");
    try {
      const res = await fetch("/api/portal/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: n, phone: p }),
      });
      const data = await res.json();
      if (!res.ok) {
        setState("error");
        setMsg(data.error || "We couldn't save that. Please try again.");
        return;
      }
      setState("saved");
      router.refresh();
    } catch {
      setState("error");
      setMsg("We couldn't reach the server. Check your connection and try again.");
    }
  };

  const field =
    "w-full rounded-[10px] border-[1.5px] border-[var(--color-line)] bg-white px-4 py-3 text-[15px] outline-none transition-colors focus:border-brand-purple";

  return (
    <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
      <label className="block">
        <span className="mb-1.5 block text-[12px] font-extrabold uppercase tracking-[1.2px] text-brand-sub">Name on certificates</span>
        <input className={field} value={n} onChange={(e) => { setN(e.target.value); setState("idle"); }} maxLength={80} required />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-[12px] font-extrabold uppercase tracking-[1.2px] text-brand-sub">Phone (optional)</span>
        <input className={field} value={p} onChange={(e) => { setP(e.target.value); setState("idle"); }} maxLength={30} inputMode="tel" />
      </label>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button
          type="submit"
          disabled={state === "busy"}
          className="rounded-full bg-brand-gradient px-7 py-3 text-[14px] font-extrabold text-white disabled:opacity-60"
        >
          {state === "busy" ? "Saving…" : "Save my details"}
        </button>
        {state === "saved" && <span className="text-[13.5px] font-bold text-[#13804f]">Saved.</span>}
        {state === "error" && <span className="text-[13.5px] font-bold text-brand-pink">{msg}</span>}
      </div>
    </form>
  );
}
