const code = (import.meta.env.VITE_CURRENCY_CODE as string | undefined)?.trim() || "CAD";

export function formatMoneyCents(cents: number | null | undefined): string {
  const c = cents ?? 0;
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: code,
    maximumFractionDigits: 0,
  }).format(c / 100);
}

/** Parse user input as major units (e.g. dollars) → minor units (cents) */
export function parseDollarsToCents(s: string): number {
  const cleaned = s.replace(/[^0-9.-]/g, "");
  if (!cleaned) return 0;
  const n = Number(cleaned);
  if (Number.isNaN(n)) return 0;
  return Math.round(n * 100);
}
