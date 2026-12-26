import { categoryLabel } from "./categories";
import { monthKeyOf } from "./dates";
import { convert } from "./money";
import type {
  Budget,
  CategoryId,
  CurrencyCode,
  ExpenseCategory,
  ISODate,
  MonthKey,
  Transaction,
  TxType,
} from "./types";

export interface Filters {
  month: MonthKey | "all";
  type: TxType | "all";
  category: CategoryId | "all";
  query: string;
}

export const DEFAULT_FILTERS: Filters = { month: "all", type: "all", category: "all", query: "" };

export function isFiltered(filters: Filters): boolean {
  return (
    filters.month !== "all" ||
    filters.type !== "all" ||
    filters.category !== "all" ||
    filters.query.trim() !== ""
  );
}

export function filterTransactions(
  transactions: readonly Transaction[],
  filters: Filters,
  { ignoreMonth = false }: { ignoreMonth?: boolean } = {},
): Transaction[] {
  const query = filters.query.trim().toLowerCase();
  return transactions.filter((tx) => {
    if (!ignoreMonth && filters.month !== "all" && monthKeyOf(tx.date) !== filters.month) {
      return false;
    }
    if (filters.type !== "all" && tx.type !== filters.type) return false;
    if (filters.category !== "all" && tx.category !== filters.category) return false;
    if (query) {
      const haystack = `${tx.note} ${categoryLabel(tx.category)}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}

/** Newest first; same-day entries by creation time. */
export function sortTransactions(transactions: readonly Transaction[]): Transaction[] {
  return [...transactions].sort(
    (a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt,
  );
}

export interface Summary {
  income: number;
  expenses: number;
  net: number;
  /** net / income, or null when there is no income to save from. */
  savingsRate: number | null;
  count: number;
}

/** Totals in `currency` minor units. Each line is converted (and rounded) once, then summed. */
export function summarize(transactions: readonly Transaction[], currency: CurrencyCode): Summary {
  let income = 0;
  let expenses = 0;
  for (const tx of transactions) {
    const amount = convert(tx.amount, tx.currency, currency);
    if (tx.type === "income") income += amount;
    else expenses += amount;
  }
  const net = income - expenses;
  return { income, expenses, net, savingsRate: income > 0 ? net / income : null, count: transactions.length };
}

export interface CategoryTotal {
  category: CategoryId;
  amount: number;
  count: number;
  /** Share of total spending, 0–1. */
  share: number;
}

export function spendingByCategory(
  transactions: readonly Transaction[],
  currency: CurrencyCode,
): CategoryTotal[] {
  const totals = new Map<CategoryId, { amount: number; count: number }>();
  let total = 0;
  for (const tx of transactions) {
    if (tx.type !== "expense") continue;
    const amount = convert(tx.amount, tx.currency, currency);
    const entry = totals.get(tx.category) ?? { amount: 0, count: 0 };
    entry.amount += amount;
    entry.count += 1;
    totals.set(tx.category, entry);
    total += amount;
  }
  return [...totals.entries()]
    .map(([category, { amount, count }]) => ({
      category,
      amount,
      count,
      share: total > 0 ? amount / total : 0,
    }))
    .sort((a, b) => b.amount - a.amount || a.category.localeCompare(b.category));
}

export interface MonthPoint {
  month: MonthKey;
  income: number;
  expenses: number;
  net: number;
}

export function monthlySeries(
  transactions: readonly Transaction[],
  months: readonly MonthKey[],
  currency: CurrencyCode,
): MonthPoint[] {
  const index = new Map(months.map((m, i) => [m, i]));
  const points = months.map((month) => ({ month, income: 0, expenses: 0, net: 0 }));
  for (const tx of transactions) {
    const i = index.get(monthKeyOf(tx.date));
    if (i === undefined) continue;
    const point = points[i]!;
    const amount = convert(tx.amount, tx.currency, currency);
    if (tx.type === "income") point.income += amount;
    else point.expenses += amount;
  }
  for (const p of points) p.net = p.income - p.expenses;
  return points;
}

export type BudgetHealth = "ok" | "near" | "over";

export interface BudgetStatus {
  category: ExpenseCategory;
  limit: number;
  spent: number;
  remaining: number;
  /** spent / limit (can exceed 1). */
  ratio: number;
  health: BudgetHealth;
}

/** Share of a budget at which we start warning. */
export const NEAR_LIMIT = 0.85;

export function budgetStatuses(
  budgets: readonly Budget[],
  transactions: readonly Transaction[],
  month: MonthKey,
  currency: CurrencyCode,
): BudgetStatus[] {
  const spentBy = new Map<CategoryId, number>();
  for (const tx of transactions) {
    if (tx.type !== "expense" || monthKeyOf(tx.date) !== month) continue;
    spentBy.set(tx.category, (spentBy.get(tx.category) ?? 0) + convert(tx.amount, tx.currency, currency));
  }
  return budgets
    .map((budget) => {
      const limit = convert(budget.amount, budget.currency, currency);
      const spent = spentBy.get(budget.category) ?? 0;
      const ratio = limit > 0 ? spent / limit : 0;
      const health: BudgetHealth = spent > limit ? "over" : ratio >= NEAR_LIMIT ? "near" : "ok";
      return { category: budget.category, limit, spent, remaining: limit - spent, ratio, health };
    })
    .sort((a, b) => b.ratio - a.ratio);
}

export interface DayGroup {
  date: ISODate;
  transactions: Transaction[];
  /** Net movement for the day in display currency. */
  net: number;
}

/** Group an already-sorted list by calendar day. */
export function groupByDay(sorted: readonly Transaction[], currency: CurrencyCode): DayGroup[] {
  const groups: DayGroup[] = [];
  for (const tx of sorted) {
    let group = groups.at(-1);
    if (!group || group.date !== tx.date) {
      group = { date: tx.date, transactions: [], net: 0 };
      groups.push(group);
    }
    group.transactions.push(tx);
    const amount = convert(tx.amount, tx.currency, currency);
    group.net += tx.type === "income" ? amount : -amount;
  }
  return groups;
}

/** "Nice" axis ticks from 0 to at least `max` (1/2/2.5/5 × 10^n steps). */
export function niceTicks(max: number, targetCount = 4): number[] {
  if (!(max > 0)) return [0];
  const rough = max / targetCount;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step =
    [1, 2, 2.5, 5, 10].map((m) => m * magnitude).find((s) => s >= rough) ?? 10 * magnitude;
  const ticks: number[] = [];
  for (let v = 0; v < max + step * 0.999; v += step) ticks.push(Math.round(v));
  return ticks;
}
