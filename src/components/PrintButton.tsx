"use client";

export default function PrintButton({ label = "Print or save as PDF" }: { label?: string }) {
  return (
    <button
      onClick={() => window.print()}
      className="rounded-full bg-brand-gradient px-7 py-3 text-[14.5px] font-extrabold text-white"
    >
      {label}
    </button>
  );
}
