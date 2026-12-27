export type CurrencyCode = "INR" | "USD" | "EUR";

export type TxType = "income" | "expense";

/** ISO calendar date in the user's local time zone, e.g. "2026-12-24". */
export type ISODate = string;

/** Calendar month key, e.g. "2026-12". */
export type MonthKey = string;

export type ExpenseCategory =
  | "housing"
  | "groceries"
  | "dining"
  | "transport"
  | "utilities"
  | "shopping"
  | "health"
  | "entertainment"
  | "subscriptions"
  | "travel"
  | "education"
  | "other-expense";

export type IncomeCategory = "salary" | "freelance" | "investments" | "refunds" | "other-income";

export type CategoryId = ExpenseCategory | IncomeCategory;

export interface Transaction {
  id: string;
  type: TxType;
  /** Positive integer in the minor unit of `currency` (paise, cents). Direction comes from `type`. */
  amount: number;
  currency: CurrencyCode;
  category: CategoryId;
  date: ISODate;
  note: string;
  createdAt: number;
}

export interface Budget {
  category: ExpenseCategory;
  /** Monthly limit, positive integer minor units of `currency`. */
  amount: number;
  currency: CurrencyCode;
}

export interface LedgerState {
  version: 1;
  /** Display currency. Every total is converted into it. */
  currency: CurrencyCode;
  transactions: Transaction[];
  budgets: Budget[];
}
