import type { ISODate, MonthKey } from "./types";

const pad = (n: number) => String(n).padStart(2, "0");

/** Local calendar date of a Date as "YYYY-MM-DD" (never via toISOString, which is UTC). */
export function toISODate(date: Date): ISODate {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function todayISO(now: Date = new Date()): ISODate {
  return toISODate(now);
}

/** Parse "YYYY-MM-DD" as a local date at midnight. */
export function parseISODate(iso: ISODate): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

export function isValidISODate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = parseISODate(value);
  return toISODate(date) === value;
}

export function monthKeyOf(iso: ISODate): MonthKey {
  return iso.slice(0, 7);
}

export function addMonths(key: MonthKey, delta: number): MonthKey {
  const [y, m] = key.split("-").map(Number);
  const date = new Date(y ?? 1970, (m ?? 1) - 1 + delta, 1);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;
}

/** The `count` month keys ending at `end` (inclusive), oldest first. */
export function monthRange(end: MonthKey, count: number): MonthKey[] {
  return Array.from({ length: count }, (_, i) => addMonths(end, i - count + 1));
}

/** Month keys from `start` to `end` inclusive, oldest first. */
export function monthsBetween(start: MonthKey, end: MonthKey): MonthKey[] {
  const out: MonthKey[] = [];
  for (let key = start; key <= end && out.length < 240; key = addMonths(key, 1)) out.push(key);
  return out;
}

const monthLong = new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" });
const monthShort = new Intl.DateTimeFormat(undefined, { month: "short" });
const monthShortYear = new Intl.DateTimeFormat(undefined, { month: "short", year: "2-digit" });
const dayLong = new Intl.DateTimeFormat(undefined, {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
});
const dayShort = new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short" });

function monthDate(key: MonthKey) {
  return parseISODate(`${key}-01`);
}

export function formatMonth(key: MonthKey, style: "long" | "short" | "shortYear" = "long") {
  const date = monthDate(key);
  if (style === "short") return monthShort.format(date);
  if (style === "shortYear") return monthShortYear.format(date);
  return monthLong.format(date);
}

export function formatDay(iso: ISODate, style: "long" | "short" = "long") {
  return (style === "long" ? dayLong : dayShort).format(parseISODate(iso));
}

const relative = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });

/** "Today", "Yesterday", otherwise a full date. */
export function formatDayHeading(iso: ISODate, today: ISODate = todayISO()) {
  const diffDays = Math.round(
    (parseISODate(iso).getTime() - parseISODate(today).getTime()) / 86_400_000,
  );
  if (diffDays === 0 || diffDays === -1) {
    const text = relative.format(diffDays, "day");
    return text.charAt(0).toUpperCase() + text.slice(1);
  }
  return formatDay(iso);
}

export function daysInMonth(key: MonthKey): number {
  const [y, m] = key.split("-").map(Number);
  return new Date(y ?? 1970, m ?? 1, 0).getDate();
}
