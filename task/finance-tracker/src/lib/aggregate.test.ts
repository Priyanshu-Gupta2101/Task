import { describe, expect, it } from "vitest";
import {
  budgetStatuses,
  DEFAULT_FILTERS,
  filterTransactions,
  groupByDay,
  monthlySeries,
  niceTicks,
  sortTransactions,
  spendingByCategory,
  summarize,
} from "./aggregate";
import type { Transaction } from "./types";

let seq = 0;
const tx = (partial: Partial<Transaction>): Transaction => ({
  id: `t${++seq}`,
  type: "expense",
  amount: 10_000,
  currency: "INR",
  category: "groceries",
  date: "2026-11-10",
  note: "",
  createdAt: seq,
  ...partial,
});

const ledger: Transaction[] = [
  tx({ type: "income", category: "salary", amount: 10_000_000, date: "2026-11-01", note: "Salary" }),
  tx({ category: "housing", amount: 3_000_000, date: "2026-11-03", note: "Rent" }),
  tx({ category: "groceries", amount: 250_050, date: "2026-11-09", note: "Weekly shop" }),
  tx({ category: "groceries", amount: 49_950, date: "2026-11-21" }),
  tx({ category: "dining", amount: 100, currency: "USD", date: "2026-12-02", note: "Coffee" }),
  tx({ type: "income", category: "salary", amount: 10_000_000, date: "2026-12-01" }),
];

describe("summarize", () => {
  it("totals income, expenses, net and savings rate in minor units", () => {
    const nov = filterTransactions(ledger, { ...DEFAULT_FILTERS, month: "2026-11" });
    const s = summarize(nov, "INR");
    expect(s).toMatchObject({ income: 10_000_000, expenses: 3_300_000, net: 6_700_000, count: 4 });
    expect(s.savingsRate).toBeCloseTo(0.67);
  });

  it("converts each line into the display currency", () => {
    const dec = filterTransactions(ledger, { ...DEFAULT_FILTERS, month: "2026-12" });
    expect(summarize(dec, "INR").expenses).toBe(8_450);
  });

  it("returns a null savings rate when there is no income", () => {
    expect(summarize([tx({})], "INR").savingsRate).toBeNull();
  });
});

describe("filterTransactions", () => {
  it("combines type, category and free-text search", () => {
    expect(filterTransactions(ledger, { ...DEFAULT_FILTERS, type: "income" })).toHaveLength(2);
    expect(filterTransactions(ledger, { ...DEFAULT_FILTERS, category: "groceries" })).toHaveLength(2);
    expect(filterTransactions(ledger, { ...DEFAULT_FILTERS, query: "rent" })).toHaveLength(1);
    // category labels are searchable too
    expect(filterTransactions(ledger, { ...DEFAULT_FILTERS, query: "dining out" })).toHaveLength(1);
  });
});

describe("spendingByCategory", () => {
  it("ranks expense categories with shares that sum to 1", () => {
    const rows = spendingByCategory(ledger, "INR");
    expect(rows.map((r) => r.category)).toEqual(["housing", "groceries", "dining"]);
    expect(rows[1]).toMatchObject({ amount: 300_000, count: 2 });
    expect(rows.reduce((sum, r) => sum + r.share, 0)).toBeCloseTo(1);
  });
});

describe("monthlySeries", () => {
  it("buckets by month including empty months", () => {
    const series = monthlySeries(ledger, ["2026-10", "2026-11", "2026-12"], "INR");
    expect(series[0]).toEqual({ month: "2026-10", income: 0, expenses: 0, net: 0 });
    expect(series[1]?.net).toBe(6_700_000);
    expect(series[2]?.expenses).toBe(8_450);
  });
});

describe("budgetStatuses", () => {
  it("flags near and over budgets for the month", () => {
    const statuses = budgetStatuses(
      [
        { category: "groceries", amount: 300_000, currency: "INR" },
        { category: "housing", amount: 2_500_000, currency: "INR" },
        { category: "dining", amount: 500_000, currency: "INR" },
      ],
      ledger,
      "2026-11",
      "INR",
    );
    expect(statuses.map((s) => [s.category, s.health])).toEqual([
      ["housing", "over"],
      ["groceries", "near"],
      ["dining", "ok"],
    ]);
    expect(statuses[0]?.remaining).toBe(-500_000);
  });
});

describe("groupByDay & niceTicks", () => {
  it("groups sorted transactions by day with a net per day", () => {
    const groups = groupByDay(sortTransactions(ledger), "INR");
    expect(groups[0]?.date).toBe("2026-12-02");
    expect(groups.find((g) => g.date === "2026-11-03")?.net).toBe(-3_000_000);
  });

  it("produces clean ticks covering the max", () => {
    expect(niceTicks(100)).toEqual([0, 25, 50, 75, 100]);
    expect(niceTicks(0)).toEqual([0]);
    expect(niceTicks(13_700).at(-1)).toBeGreaterThanOrEqual(13_700);
  });
});
