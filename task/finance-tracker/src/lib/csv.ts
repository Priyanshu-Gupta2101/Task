import { categoryLabel, categoryType, resolveCategory } from "./categories";
import { isValidISODate } from "./dates";
import { isCurrencyCode, parseAmount, toDecimalString } from "./money";
import type { CurrencyCode, Transaction, TxType } from "./types";

export const CSV_HEADER = ["date", "type", "category", "amount", "currency", "note"] as const;

/** Cells that spreadsheets would evaluate as formulas get a leading apostrophe. */
const FORMULA_START = /^[=+\-@\t\r]/;

function escapeCell(value: string): string {
  const safe = FORMULA_START.test(value) ? `'${value}` : value;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export function toCSV(transactions: readonly Transaction[]): string {
  const lines = [CSV_HEADER.join(",")];
  for (const tx of transactions) {
    lines.push(
      [
        tx.date,
        tx.type,
        categoryLabel(tx.category),
        toDecimalString(tx.amount, tx.currency),
        tx.currency,
        tx.note,
      ]
        .map(escapeCell)
        .join(","),
    );
  }
  return `${lines.join("\r\n")}\r\n`;
}

/** RFC 4180 parser: quoted fields, escaped quotes, CRLF/LF, embedded newlines. */
export function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  const src = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < src.length; i++) {
    const ch = src[i]!;
    if (quoted) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          field += '"';
          i++;
        } else quoted = false;
      } else field += ch;
    } else if (ch === '"' && field === "") quoted = true;
    else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && src[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += ch;
  }
  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((cell) => cell.trim() !== ""));
}

export interface ImportResult {
  transactions: Omit<Transaction, "id" | "createdAt">[];
  errors: string[];
}

const MAX_ERRORS = 5;

export function importCSV(text: string, fallbackCurrency: CurrencyCode): ImportResult {
  const rows = parseCSV(text);
  const errors: string[] = [];
  const transactions: ImportResult["transactions"] = [];
  const header = rows[0]?.map((h) => h.trim().toLowerCase()) ?? [];
  const col = (name: (typeof CSV_HEADER)[number]) => header.indexOf(name);
  for (const required of ["date", "type", "amount"] as const) {
    if (col(required) === -1) {
      return { transactions, errors: [`Missing required column “${required}”.`] };
    }
  }
  const unquote = (value: string) => (/^'[=+\-@]/.test(value) ? value.slice(1) : value);

  rows.slice(1).forEach((cells, i) => {
    const line = i + 2;
    const get = (name: (typeof CSV_HEADER)[number]) => {
      const index = col(name);
      return index === -1 ? "" : unquote((cells[index] ?? "").trim());
    };
    const fail = (message: string) => {
      if (errors.length < MAX_ERRORS) errors.push(`Row ${line}: ${message}`);
      else if (errors.length === MAX_ERRORS) errors.push("…more rows skipped.");
    };

    const date = get("date");
    if (!isValidISODate(date)) return fail(`invalid date “${date}” (use YYYY-MM-DD).`);
    const rawType = get("type").toLowerCase();
    if (rawType !== "income" && rawType !== "expense") {
      return fail(`type must be “income” or “expense”.`);
    }
    const type: TxType = rawType;
    const rawCurrency = get("currency").toUpperCase();
    const currency = isCurrencyCode(rawCurrency) ? rawCurrency : fallbackCurrency;
    const amount = parseAmount(get("amount"), currency);
    if (amount === null) return fail(`invalid amount “${get("amount")}”.`);
    let category = resolveCategory(get("category"), type);
    if (categoryType(category) !== type) category = type === "income" ? "other-income" : "other-expense";
    transactions.push({ date, type, amount, currency, category, note: get("note").slice(0, 120) });
  });
  return { transactions, errors };
}
