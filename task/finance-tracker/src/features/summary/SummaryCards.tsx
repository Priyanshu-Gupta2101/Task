import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import type { Summary } from "../../lib/aggregate";
import { formatMoney, formatPercent } from "../../lib/money";
import type { CurrencyCode } from "../../lib/types";

interface SummaryCardsProps {
  current: Summary;
  previous: Summary | null;
  previousLabel: string | null;
  currency: CurrencyCode;
}

type Direction = "up" | "down" | "flat";

interface Delta {
  text: string;
  direction: Direction;
  good: boolean | null;
}

function relativeDelta(now: number, before: number, upIsGood: boolean): Delta | null {
  if (before === 0) return null;
  const change = (now - before) / Math.abs(before);
  if (Math.abs(change) < 0.0005) return { text: "No change", direction: "flat", good: null };
  const direction: Direction = change > 0 ? "up" : "down";
  return {
    text: formatPercent(Math.abs(change)),
    direction,
    good: direction === "up" ? upIsGood : !upIsGood,
  };
}

function pointsDelta(now: number | null, before: number | null): Delta | null {
  if (now === null || before === null) return null;
  const pts = (now - before) * 100;
  if (Math.abs(pts) < 0.05) return { text: "No change", direction: "flat", good: null };
  return {
    text: `${Math.abs(pts).toFixed(1)} pts`,
    direction: pts > 0 ? "up" : "down",
    good: pts > 0,
  };
}

export function SummaryCards({ current, previous, previousLabel, currency }: SummaryCardsProps) {
  const money = (v: number) => formatMoney(v, currency, { trimZeroFraction: true });
  const tiles = [
    {
      label: "Income",
      value: money(current.income),
      delta: previous && relativeDelta(current.income, previous.income, true),
    },
    {
      label: "Expenses",
      value: money(current.expenses),
      delta: previous && relativeDelta(current.expenses, previous.expenses, false),
    },
    {
      label: "Net cash flow",
      value: formatMoney(current.net, currency, { signDisplay: "exceptZero", trimZeroFraction: true }),
      delta: previous && relativeDelta(current.net, previous.net, true),
    },
    {
      label: "Savings rate",
      value: current.savingsRate === null ? "—" : formatPercent(current.savingsRate),
      hint: current.savingsRate === null ? "No income in this period" : "Share of income kept",
      delta: previous && pointsDelta(current.savingsRate, previous.savingsRate),
    },
  ];

  return (
    <section aria-label="Summary" className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
      {tiles.map((tile) => (
        <article key={tile.label} className="card min-w-0 p-4 sm:p-5">
          <h3 className="text-sm text-ink-2">{tile.label}</h3>
          <p className="mt-1.5 truncate text-xl font-semibold tracking-tight text-ink sm:text-2xl" title={tile.value}>
            {tile.value}
          </p>
          <div className="mt-2 min-h-5 text-xs">
            {tile.delta && previousLabel ? (
              <DeltaBadge delta={tile.delta} against={previousLabel} />
            ) : (
              <span className="text-muted">{"hint" in tile ? tile.hint : " "}</span>
            )}
          </div>
        </article>
      ))}
    </section>
  );
}

function DeltaBadge({ delta, against }: { delta: Delta; against: string }) {
  const Icon = delta.direction === "up" ? ArrowUpRight : delta.direction === "down" ? ArrowDownRight : Minus;
  const tone = delta.good === null ? "text-muted" : delta.good ? "text-good" : "text-bad";
  const verb = delta.direction === "up" ? "Up" : delta.direction === "down" ? "Down" : "";
  return (
    <span className="flex flex-wrap items-center gap-x-1">
      <span className={`inline-flex items-center gap-0.5 font-semibold ${tone}`}>
        <Icon size={14} strokeWidth={2.25} aria-hidden />
        <span className="sr-only">{verb} </span>
        {delta.text}
      </span>
      <span className="text-muted">vs {against}</span>
    </span>
  );
}
