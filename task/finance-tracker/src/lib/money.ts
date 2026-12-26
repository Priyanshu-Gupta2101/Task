import type { CurrencyCode } from "./types";

export interface CurrencyMeta {
  code: CurrencyCode;
  name: string;
  /** Locale used for grouping & symbol placement (INR uses lakh/crore grouping). */
  locale: string;
  /** Indicative demo rate: INR per one unit, scaled by RATE_SCALE (integer, no floats). */
  inrRate: number;
}

const RATE_SCALE = 10_000;

export const CURRENCIES: Record<CurrencyCode, CurrencyMeta> = {
  INR: { code: "INR", name: "Indian rupee", locale: "en-IN", inrRate: 1 * RATE_SCALE },
  USD: { code: "USD", name: "US dollar", locale: "en-US", inrRate: 845_000 }, // 84.50
  EUR: { code: "EUR", name: "Euro", locale: "en-IE", inrRate: 912_000 }, // 91.20
};

export const CURRENCY_CODES = Object.keys(CURRENCIES) as CurrencyCode[];

export function isCurrencyCode(value: unknown): value is CurrencyCode {
  return typeof value === "string" && value in CURRENCIES;
}

const digitsCache = new Map<CurrencyCode, number>();

/** Number of minor-unit digits for a currency, straight from Intl (2 for INR/USD/EUR). */
export function minorDigits(currency: CurrencyCode): number {
  let digits = digitsCache.get(currency);
  if (digits === undefined) {
    digits =
      new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions()
        .maximumFractionDigits ?? 2;
    digitsCache.set(currency, digits);
  }
  return digits;
}

/**
 * Convert an integer minor-unit amount between currencies at the fixed demo rates.
 * BigInt keeps the intermediate product exact; the single rounding step (half away
 * from zero, as on a bank statement) happens at the end.
 */
export function convert(amount: number, from: CurrencyCode, to: CurrencyCode): number {
  if (from === to) return amount;
  if (!Number.isSafeInteger(amount)) throw new RangeError(`Not an integer amount: ${amount}`);
  const shift = minorDigits(to) - minorDigits(from);
  const numerator =
    BigInt(amount) * BigInt(CURRENCIES[from].inrRate) * 10n ** BigInt(Math.max(shift, 0));
  const denominator = BigInt(CURRENCIES[to].inrRate) * 10n ** BigInt(Math.max(-shift, 0));
  let quotient = numerator / denominator;
  const remainder = numerator % denominator;
  const absRemainder = remainder < 0n ? -remainder : remainder;
  if (absRemainder * 2n >= denominator) quotient += numerator < 0n ? -1n : 1n;
  return Number(quotient);
}

/** Integer minor units -> exact decimal string ("123456" -> "1234.56"). No float math. */
export function toDecimalString(amount: number, currency: CurrencyCode): string {
  if (!Number.isSafeInteger(amount)) throw new RangeError(`Not an integer amount: ${amount}`);
  const digits = minorDigits(currency);
  const negative = amount < 0;
  const abs = String(Math.abs(amount)).padStart(digits + 1, "0");
  const major = abs.slice(0, abs.length - digits);
  const minor = abs.slice(abs.length - digits);
  return `${negative ? "-" : ""}${major}${digits > 0 ? `.${minor}` : ""}`;
}

export const MAX_AMOUNT = 1_000_000_000_00; // 1 billion major units

/**
 * Parse user input ("1,24,500.5", "₹ 99", "12.30") into positive integer minor units.
 * Returns null for anything ambiguous: negatives, too many decimals, empty, zero.
 */
export function parseAmount(input: string, currency: CurrencyCode): number | null {
  const cleaned = input.replace(/[\s,_]/g, "").replace(/^[^\d.-]+/, "");
  const digits = minorDigits(currency);
  const pattern = digits > 0 ? new RegExp(`^(\\d*)(?:\\.(\\d{0,${digits}}))?$`) : /^(\d+)$/;
  const match = pattern.exec(cleaned);
  if (!match || cleaned === "" || cleaned === ".") return null;
  const major = match[1] || "0";
  const minor = (match[2] ?? "").padEnd(digits, "0");
  const value = Number(major) * 10 ** digits + Number(minor || "0");
  if (!Number.isSafeInteger(value) || value <= 0 || value > MAX_AMOUNT) return null;
  return value;
}

type SignDisplay = "auto" | "always" | "exceptZero" | "never";

const formatterCache = new Map<string, Intl.NumberFormat>();

function formatter(currency: CurrencyCode, signDisplay: SignDisplay, compact: boolean) {
  const key = `${currency}|${signDisplay}|${compact}`;
  let fmt = formatterCache.get(key);
  if (!fmt) {
    fmt = new Intl.NumberFormat(CURRENCIES[currency].locale, {
      style: "currency",
      currency,
      signDisplay,
      ...(compact
        ? { notation: "compact", maximumFractionDigits: 1 }
        : { minimumFractionDigits: minorDigits(currency) }),
    });
    formatterCache.set(key, fmt);
  }
  return fmt;
}

export interface FormatOptions {
  signDisplay?: SignDisplay;
  /** Compact notation for axes and tight tiles: ₹1.4L, $12K. */
  compact?: boolean;
  /** Drop ".00" when the amount is whole. */
  trimZeroFraction?: boolean;
}

/** Format integer minor units. Full precision goes through Intl as an exact decimal string. */
export function formatMoney(amount: number, currency: CurrencyCode, options: FormatOptions = {}) {
  const { signDisplay = "auto", compact = false, trimZeroFraction = false } = options;
  if (compact) {
    return formatter(currency, signDisplay, true).format(amount / 10 ** minorDigits(currency));
  }
  const decimal = toDecimalString(amount, currency) as `${number}`;
  const text = formatter(currency, signDisplay, false).format(decimal);
  if (trimZeroFraction && amount % 10 ** minorDigits(currency) === 0) {
    return text.replace(/[.,]0+(?=\D*$)/, "");
  }
  return text;
}

/** The currency symbol as the locale renders it (₹, $, €). */
export function currencySymbol(currency: CurrencyCode): string {
  return (
    formatter(currency, "auto", false)
      .formatToParts(0)
      .find((p) => p.type === "currency")?.value ?? currency
  );
}

const percentFmt = new Intl.NumberFormat("en", {
  style: "percent",
  maximumFractionDigits: 1,
});

export function formatPercent(ratio: number): string {
  return percentFmt.format(ratio);
}
