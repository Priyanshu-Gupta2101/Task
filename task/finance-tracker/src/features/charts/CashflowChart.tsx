import { useState } from "react";
import { niceTicks, type MonthPoint } from "../../lib/aggregate";
import { formatMonth } from "../../lib/dates";
import { formatMoney } from "../../lib/money";
import type { CurrencyCode, MonthKey } from "../../lib/types";
import { useElementWidth } from "../../hooks/useElementWidth";
import { DataTable } from "./ChartCard";

interface CashflowChartProps {
  points: MonthPoint[];
  currency: CurrencyCode;
  highlight: MonthKey | null;
  onSelectMonth: (month: MonthKey) => void;
}

const PLOT_H = 200;
const M = { top: 12, right: 4, bottom: 28, left: 52 };
const BAR_MAX = 24;
const GAP = 2;

/** Rect with 4px rounded data-end (top) and a square baseline. */
function columnPath(x: number, y: number, w: number, h: number) {
  if (h <= 0) return "";
  const r = Math.min(4, h, w / 2);
  return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
}

export function CashflowChart({ points, currency, highlight, onSelectMonth }: CashflowChartProps) {
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);

  const plotW = Math.max(120, width - M.left - M.right);
  const max = Math.max(1, ...points.map((p) => Math.max(p.income, p.expenses)));
  const ticks = niceTicks(max, 4);
  const top = ticks.at(-1) ?? max;
  const y = (v: number) => M.top + PLOT_H - (v / top) * PLOT_H;
  const band = plotW / points.length;
  const barW = Math.max(6, Math.min(BAR_MAX, (band * 0.62 - GAP) / 2));
  const height = M.top + PLOT_H + M.bottom;
  const focused = active ?? -1;
  const focusPoint = focused >= 0 ? points[focused] : undefined;

  const money = (v: number) => formatMoney(v, currency, { trimZeroFraction: true });

  return (
    <div>
      {/* Legend doubles as the direct label for the highlighted month */}
      <ul className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm" aria-label="Legend">
        <LegendItem colorVar="--series-1" label="Income" />
        <LegendItem colorVar="--series-2" label="Expenses" />
      </ul>

      <div ref={ref} className="relative">
        <svg
          width="100%"
          height={height}
          viewBox={`0 0 ${Math.max(width, 200)} ${height}`}
          role="group"
          aria-label="Monthly income and expenses"
          className="block overflow-visible"
          onPointerLeave={() => setActive(null)}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line
                x1={M.left}
                x2={M.left + plotW}
                y1={y(t)}
                y2={y(t)}
                stroke={t === 0 ? "var(--baseline)" : "var(--grid)"}
                strokeWidth={1}
                shapeRendering="crispEdges"
              />
              <text
                x={M.left - 8}
                y={y(t)}
                dy="0.32em"
                textAnchor="end"
                className="fill-muted text-[11px] tabular-nums"
              >
                {formatMoney(t, currency, { compact: true })}
              </text>
            </g>
          ))}

          {points.map((p, i) => {
            const x0 = M.left + i * band;
            const cx = x0 + band / 2;
            const dim = highlight !== null && highlight !== p.month;
            const label = `${formatMonth(p.month)}: income ${money(p.income)}, expenses ${money(
              p.expenses,
            )}, net ${money(p.net)}`;
            return (
              <g
                key={p.month}
                tabIndex={0}
                role="button"
                aria-label={`${label}. Show this month.`}
                aria-pressed={highlight === p.month}
                className="cursor-pointer outline-none [&:focus-visible>.hit]:stroke-[var(--focus)]"
                onPointerEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                onClick={() => onSelectMonth(p.month)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectMonth(p.month);
                  }
                }}
              >
                <rect
                  className="hit"
                  x={x0 + 2}
                  y={M.top - 4}
                  width={band - 4}
                  height={PLOT_H + 8}
                  rx={8}
                  fill={active === i ? "var(--surface-2)" : "transparent"}
                  stroke="transparent"
                  strokeWidth={2}
                />
                <g opacity={dim ? 0.38 : 1} className="transition-opacity">
                  <path
                    className="chart-bar"
                    d={columnPath(cx - GAP / 2 - barW, y(p.income), barW, y(0) - y(p.income))}
                    fill="var(--series-1)"
                  />
                  <path
                    className="chart-bar"
                    d={columnPath(cx + GAP / 2, y(p.expenses), barW, y(0) - y(p.expenses))}
                    fill="var(--series-2)"
                  />
                </g>
                <text
                  x={cx}
                  y={M.top + PLOT_H + 18}
                  textAnchor="middle"
                  className={`text-[11px] ${highlight === p.month ? "fill-ink font-semibold" : "fill-muted"}`}
                >
                  {formatMonth(p.month, "short")}
                </text>
              </g>
            );
          })}
        </svg>

        {focusPoint && active !== null && (
          <Tooltip
            x={M.left + (focused + 0.5) * band}
            side={M.left + (focused + 0.5) * band > width / 2 ? "left" : "right"}
            offset={band / 2 - 2}
            title={formatMonth(focusPoint.month)}
            rows={[
              { key: "--series-1", label: "Income", value: money(focusPoint.income) },
              { key: "--series-2", label: "Expenses", value: money(focusPoint.expenses) },
              { key: null, label: "Net", value: formatMoney(focusPoint.net, currency, { signDisplay: "exceptZero", trimZeroFraction: true }) },
            ]}
          />
        )}
      </div>
    </div>
  );
}

function LegendItem({ colorVar, label }: { colorVar: string; label: string }) {
  return (
    <li className="flex items-center gap-2 text-ink-2">
      <span className="size-2.5 rounded-[3px]" style={{ background: `var(${colorVar})` }} aria-hidden />
      {label}
    </li>
  );
}

function Tooltip({
  x,
  side,
  offset,
  title,
  rows,
}: {
  x: number;
  side: "left" | "right";
  offset: number;
  title: string;
  rows: { key: string | null; label: string; value: string }[];
}) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute top-2 z-10 w-44 rounded-xl border border-line bg-surface px-3 py-2.5 text-xs shadow-card ${
        side === "left" ? "-translate-x-full" : ""
      }`}
      style={{ left: side === "left" ? x - offset : x + offset }}
    >
      <p className="mb-1.5 font-medium text-ink-2">{title}</p>
      <dl className="space-y-1">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center gap-2">
            <span
              className="h-0.5 w-3 rounded-full"
              style={{ background: r.key ? `var(${r.key})` : "transparent" }}
            />
            <dt className="text-muted">{r.label}</dt>
            <dd className="ml-auto font-semibold text-ink tabular-nums">{r.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function CashflowTable({ points, currency }: { points: MonthPoint[]; currency: CurrencyCode }) {
  const money = (v: number) => formatMoney(v, currency, { trimZeroFraction: true });
  return (
    <DataTable
      caption="Income and expenses by month"
      columns={["Month", "Income", "Expenses", "Net"]}
      rows={points.map((p) => [
        formatMonth(p.month, "shortYear"),
        money(p.income),
        money(p.expenses),
        formatMoney(p.net, currency, { signDisplay: "exceptZero", trimZeroFraction: true }),
      ])}
    />
  );
}
