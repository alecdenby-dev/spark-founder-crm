import type { ReactNode } from "react";

const tones = {
  green:
    "border-spark-200/80 bg-gradient-to-br from-spark-50 to-white shadow-sm shadow-spark-100/40",
  sky: "border-sky-200/80 bg-gradient-to-br from-sky-50 to-white shadow-sm shadow-sky-100/40",
  amber:
    "border-amber-200/80 bg-gradient-to-br from-amber-50 to-white shadow-sm shadow-amber-100/40",
  rose: "border-rose-200/80 bg-gradient-to-br from-rose-50 to-white shadow-sm shadow-rose-100/40",
} as const;

export function StatCard({
  label,
  value,
  hint,
  tone = "green",
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  tone?: keyof typeof tones;
}) {
  return (
    <div className={`rounded-xl border p-5 ${tones[tone]}`}>
      <div className="text-xs font-semibold uppercase tracking-wide text-neutral-600">
        {label}
      </div>
      <div className="mt-2 text-3xl font-bold tracking-tight text-neutral-900">{value}</div>
      {hint ? <div className="mt-2 text-sm leading-snug text-neutral-600">{hint}</div> : null}
    </div>
  );
}
