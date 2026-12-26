import { isCategoryId } from "../lib/categories";
import { isValidISODate } from "../lib/dates";
import { isCurrencyCode } from "../lib/money";
import { createSeedState } from "../lib/seed";
import type { Budget, LedgerState, Transaction } from "../lib/types";

export const STORAGE_KEY = "kosha.ledger.v1";

function isTransaction(value: unknown): value is Transaction {
  if (typeof value !== "object" || value === null) return false;
  const tx = value as Record<string, unknown>;
  return (
    typeof tx.id === "string" &&
    (tx.type === "income" || tx.type === "expense") &&
    Number.isSafeInteger(tx.amount) &&
    (tx.amount as number) > 0 &&
    isCurrencyCode(tx.currency) &&
    typeof tx.category === "string" &&
    isCategoryId(tx.category) &&
    typeof tx.date === "string" &&
    isValidISODate(tx.date) &&
    typeof tx.note === "string" &&
    typeof tx.createdAt === "number"
  );
}

function isBudget(value: unknown): value is Budget {
  if (typeof value !== "object" || value === null) return false;
  const b = value as Record<string, unknown>;
  return (
    typeof b.category === "string" &&
    isCategoryId(b.category) &&
    Number.isSafeInteger(b.amount) &&
    isCurrencyCode(b.currency)
  );
}

/** Load and validate persisted state; anything malformed falls back to fresh demo data. */
export function loadLedger(): LedgerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedState();
    const parsed = JSON.parse(raw) as Partial<LedgerState>;
    if (parsed.version !== 1 || !Array.isArray(parsed.transactions)) return createSeedState();
    return {
      version: 1,
      currency: isCurrencyCode(parsed.currency) ? parsed.currency : "INR",
      transactions: parsed.transactions.filter(isTransaction),
      budgets: Array.isArray(parsed.budgets) ? parsed.budgets.filter(isBudget) : [],
    };
  } catch {
    return createSeedState();
  }
}

export function saveLedger(state: LedgerState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or disabled (private mode): the session keeps working in memory.
  }
}
