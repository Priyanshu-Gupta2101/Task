import { useMemo } from "react";
import {
  budgetStatuses,
  filterTransactions,
  monthlySeries,
  sortTransactions,
  spendingByCategory,
  summarize,
  type Filters,
} from "../../lib/aggregate";
import { addMonths, daysInMonth, formatMonth, monthKeyOf, monthRange, monthsBetween, todayISO } from "../../lib/dates";
import type { LedgerState, MonthKey } from "../../lib/types";

/** All derived numbers for the dashboard, computed from one ledger + one filter set. */
export function useDashboardData(state: LedgerState, filters: Filters) {
  const { transactions, budgets, currency } = state;
  const today = todayISO();
  const currentMonth = monthKeyOf(today);

  return useMemo(() => {
    let earliest: MonthKey = currentMonth;
    let latest: MonthKey = currentMonth;
    for (const tx of transactions) {
      const m = monthKeyOf(tx.date);
      if (m < earliest) earliest = m;
      if (m > latest) latest = m;
    }
    const months = monthsBetween(earliest, latest).reverse();

    const filtered = sortTransactions(filterTransactions(transactions, filters));
    const summary = summarize(filtered, currency);

    // Compare like with like: a month in progress is compared with the same days of last month.
    let previous = null;
    let previousLabel: string | null = null;
    if (filters.month !== "all") {
      const previousMonth = addMonths(filters.month, -1);
      const inProgress = filters.month === currentMonth;
      const cutoff = inProgress ? Math.min(Number(today.slice(8, 10)), daysInMonth(previousMonth)) : 31;
      const prevTx = filterTransactions(transactions, { ...filters, month: previousMonth }).filter(
        (tx) => Number(tx.date.slice(8, 10)) <= cutoff,
      );
      if (prevTx.length > 0) {
        previous = summarize(prevTx, currency);
        previousLabel = inProgress
          ? `${formatMonth(previousMonth, "short")} 1–${cutoff}`
          : formatMonth(previousMonth, "short");
      }
    }

    const span = Math.min(12, Math.max(6, monthsBetween(earliest, latest).length));
    const chartMonths = monthRange(latest, span);
    const cashflow = monthlySeries(
      filterTransactions(transactions, filters, { ignoreMonth: true }),
      chartMonths,
      currency,
    );
    const categories = spendingByCategory(
      filterTransactions(transactions, { ...filters, category: "all" }),
      currency,
    );

    const budgetMonth = filters.month === "all" ? currentMonth : filters.month;
    const budgetsForMonth = budgetStatuses(budgets, transactions, budgetMonth, currency);

    return {
      currentMonth,
      months,
      filtered,
      summary,
      previous,
      previousLabel,
      cashflow,
      categories,
      budgetMonth,
      budgetsForMonth,
    };
  }, [transactions, budgets, currency, filters, currentMonth, today]);
}
