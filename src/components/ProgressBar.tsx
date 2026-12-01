export default function ProgressBar({
  done,
  total,
  label,
  onDark = false,
}: {
  done: number;
  total: number;
  label?: string;
  onDark?: boolean;
}) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <div>
      <div className={`mb-1.5 flex justify-between text-[13px] font-semibold ${onDark ? "text-white" : "text-brand-sub"}`}>
        <span>{label ?? "Your progress"}</span>
        <span>
          {done} of {total}
        </span>
      </div>
      <div className={`h-2.5 overflow-hidden rounded-full ${onDark ? "bg-white/25" : "bg-brand-lavender"}`}>
        <div className={`h-full rounded-full ${onDark ? "bg-white" : "bg-brand-gradient"}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
