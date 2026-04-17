type Tone = "neutral" | "green" | "amber" | "red" | "blue";

export function Badge({
  children,
  tone = "neutral",
}: {
  children: string;
  tone?: Tone;
}) {
  const map: Record<Tone, string> = {
    neutral: "bg-neutral-100 text-neutral-800 ring-neutral-200",
    green: "bg-spark-50 text-spark-900 ring-spark-200",
    amber: "bg-amber-50 text-amber-900 ring-amber-200",
    red: "bg-red-50 text-red-800 ring-red-200",
    blue: "bg-sky-50 text-sky-900 ring-sky-200",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${map[tone]}`}
    >
      {children}
    </span>
  );
}
