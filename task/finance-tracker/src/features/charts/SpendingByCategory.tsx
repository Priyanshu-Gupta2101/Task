import { useState } from "react";
import type { CategoryTotal } from "../../lib/aggregate";
import { categoryLabel } from "../../lib/categories";
import { formatMoney, formatPercent } from "../../lib/money";
import type { CategoryId, CurrencyCode } from "../../lib/types";
import { DataTable } from "./ChartCard";

const MAX_ROWS = 7;

interface Row {
  key: string;
  category: CategoryId | null;
  label: string;
  amount: number;
  share: number;
  count: number;
}

/** Top categories, with the long tail folded into one "Everything else" row. */
function foldCategories(totals: readonly CategoryTotal[]): Row[] {
  const toRow = (t: CategoryTotal): Row => ({
    key: t.category,
    category: t.category,
    label: categoryLabel(t.category),
    amount: t.amount,
    share: t.share,
    count: t.count,
  });
  if (totals.length <= MAX_ROWS + 1) return totals.map(toRow);
  const head = totals.slice(0, MAX_ROWS).map(toRow);
  const tail = totals.slice(MAX_ROWS);
  head.push({
    key: "__rest",
    category: null,
    label: `Other (${tail.length})`,
    amount: tail.reduce((s, t) => s + t.amount, 0),
    share: tail.reduce((s, t) => s + t.share, 0),
    count: tail.reduce((s, t) => s + t.count, 0),
  });
  return head;
}

interface Props {
  totals: CategoryTotal[];
  currency: CurrencyCode;
  selected: CategoryId | "all";
  onSelect: (category: CategoryId) => void;
}

/**
 * Horizontal bars — one series, so one color (slot 1). Bars carry 4px rounded
 * data-ends, square baselines, and the value sits at the tip.
 */
export function SpendingByCategory({ totals, currency, selected, onSelect }: Props) {
  const rows = foldCategories(totals);
  const max = Math.max(1, ...rows.map((r) => r.amount));
  const [active, setActive] = useState<string | null>(null);

  return (
    <ul className="space-y-1" aria-label="Spending by category">
      {rows.map((row) => {
        const dim = selected !== "all" && row.category !== selected;
        const amount = formatMoney(row.amount, currency, { trimZeroFraction: true });
        const content = (
          <>
            <span className="w-28 shrink-0 truncate text-left text-sm text-ink-2 sm:w-32">{row.label}</span>
            <span className="flex min-w-0 flex-1 items-center gap-2">
              <span
                className="chart-bar block h-4 rounded-r-[4px] bg-series-1 transition-opacity"
                style={{
                  width: `calc((100% - 6rem) * ${row.amount / max})`,
                  minWidth: 2,
                  opacity: dim ? 0.38 : 1,
                }}
              />
              <span className="shrink-0 text-xs font-medium text-ink tabular-nums">
                {formatMoney(row.amount, currency, { compact: true })}
              </span>
            </span>
          </>
        );
        const tooltip = active === row.key && (
          <span
            aria-hidden
            className="pointer-events-none absolute right-0 bottom-full z-10 mb-1 w-48 rounded-xl border border-line bg-surface px-3 py-2 text-left text-xs shadow-card"
          >
            <span className="block font-semibold text-ink tabular-nums">{amount}</span>
            <span className="block text-muted">
              {formatPercent(row.share)} of spending · {row.count} {row.count === 1 ? "payment" : "payments"}
            </span>
          </span>
        );
        const common = {
          className:
            "relative flex w-full items-center gap-3 rounded-lg px-2 py-1.5 transition-colors hover:bg-surface-2",
          onPointerEnter: () => setActive(row.key),
          onPointerLeave: () => setActive(null),
          onFocus: () => setActive(row.key),
          onBlur: () => setActive(null),
        };
        const description = `${row.label}: ${amount}, ${formatPercent(row.share)} of spending`;
        return (
          <li key={row.key}>
            {row.category ? (
              <button
                type="button"
                {...common}
                className={`${common.className} cursor-pointer`}
                aria-label={`${description}. Filter by ${row.label}.`}
                aria-pressed={selected === row.category}
                onClick={() => row.category && onSelect(row.category)}
              >
                {content}
                {tooltip}
              </button>
            ) : (
              <div {...common} tabIndex={0} aria-label={description}>
                {content}
                {tooltip}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function SpendingTable({ totals, currency }: { totals: CategoryTotal[]; currency: CurrencyCode }) {
  return (
    <DataTable
      caption="Spending by category"
      columns={["Category", "Amount", "Share", "Payments"]}
      rows={totals.map((t) => [
        categoryLabel(t.category),
        formatMoney(t.amount, currency, { trimZeroFraction: true }),
        formatPercent(t.share),
        t.count,
      ])}
    />
  );
}
