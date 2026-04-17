/** YYYY-MM-DD in local calendar semantics for UI prioritization */

export type FollowUpBucket = "overdue" | "today" | "this_week" | "later" | "none";

function parseLocalDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function startOfToday(): Date {
  const t = new Date();
  return new Date(t.getFullYear(), t.getMonth(), t.getDate());
}

function addDays(d: Date, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

export function followUpBucket(
  nextFollowUp: string | null | undefined
): FollowUpBucket {
  if (!nextFollowUp) return "none";
  const due = parseLocalDate(nextFollowUp);
  const today = startOfToday();
  const endOfWeek = addDays(today, 7);
  if (due < today) return "overdue";
  if (due.getTime() === today.getTime()) return "today";
  if (due > today && due <= endOfWeek) return "this_week";
  return "later";
}

export function formatISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
