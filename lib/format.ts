/**
 * Formatting helpers. Dates are plain `YYYY-MM-DD` strings in the mock data, so
 * they are parsed as local time (never `new Date("2025-03-03")`, which is UTC
 * and can slip a day west of Greenwich).
 */

/**
 * A date that may not be set yet.
 *
 * Every phase of the seed project happens to carry a date, which is why the
 * call sites used to assert one with `!`. A project opened today carries none
 * at all, so the assertion was a crash waiting for the first new build.
 */
export const formatDateOr = (iso: string | undefined, fallback: string) =>
  iso ? formatDate(iso) : fallback;

function toLocalDate(iso: string): Date {
  const [datePart, timePart] = iso.split("T");
  const [y, m, d] = datePart.split("-").map(Number);
  if (!timePart) return new Date(y, m - 1, d);
  const [hh, mm] = timePart.split(":").map(Number);
  return new Date(y, m - 1, d, hh, mm);
}

/** "2025-03-03" → "Mar 3, 2025" */
export function formatDate(iso: string): string {
  return toLocalDate(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/** "2025-03-03" → "Mar 3" */
export function formatMonthDay(iso: string): string {
  return toLocalDate(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

/** "2025-03-03" → "2025" */
export function formatYear(iso: string): string {
  return String(toLocalDate(iso).getFullYear());
}

/** "2025-03-03T09:12:00" → "9:12 AM" */
export function formatTime(iso: string): string {
  return toLocalDate(iso).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

/** 312000 → "$312,000" */
export function money(n: number): string {
  return `$${n.toLocaleString("en-US")}`;
}

/** Whole days between two dates, never negative. */
export function daysBetween(fromIso: string, toIso: string): number {
  const ms = toLocalDate(toIso).getTime() - toLocalDate(fromIso).getTime();
  return Math.max(0, Math.round(ms / 86_400_000));
}

/** "Jordan Tran" → "JT" */
export function initials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("");
}
