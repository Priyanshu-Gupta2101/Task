import { useState } from "react";
import { linear, useElementWidth } from "./scale";

export interface BarDatum {
  label: string;
  value: number;
}

interface BarChartProps {
  data: BarDatum[];
  label: string;
  seriesName: string;
  formatValue: (v: number) => string;
  /** Short format for the value printed at each bar tip. */
  formatTip?: (v: number) => string;
  height?: number;
}

const MAX_BAR = 20;
const RADIUS = 4;
const VALUE_GUTTER = 44;

/** Horizontal bar path: square at the baseline (left), 4px rounded data-end (right). */
function barPath(x: number, y: number, w: number, h: number) {
  const r = Math.min(RADIUS, h / 2, w);
  return `M${x},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h - r}Q${x + w},${y + h} ${x + w - r},${y + h}H${x}Z`;
}

/**
 * Single-series horizontal bar chart in plain SVG. Category labels sit on the left so they
 * never collide on narrow screens; values are printed at the bar tips.
 */
export function BarChart({
  data,
  label,
  seriesName,
  formatValue,
  formatTip = formatValue,
  height = 260,
}: BarChartProps) {
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);

  const labelW = Math.min(120, Math.max(56, Math.max(...data.map((d) => d.label.length)) * 7 + 12));
  const innerW = Math.max(0, width - labelW - VALUE_GUTTER);
  const rowH = data.length ? height / data.length : 0;
  const barH = Math.min(MAX_BAR, rowH * 0.5);
  const max = Math.max(...data.map((d) => d.value), 1);
  const x = linear([0, max], [0, innerW]);

  const a = active !== null ? data[active] : undefined;

  return (
    <div ref={ref} className="relative w-full select-none" style={{ height }}>
      {width > 0 && (
        <svg width={width} height={height} role="group" aria-label={label} className="block">
          {data.map((d, i) => {
            const cy = rowH * i + rowH / 2;
            const w = Math.max(2, x(d.value));
            return (
              <g key={d.label}>
                {active === i && (
                  <rect
                    x={0}
                    y={rowH * i + 2}
                    width={width}
                    height={rowH - 4}
                    rx={6}
                    fill="var(--chart-grid)"
                    opacity={0.7}
                  />
                )}
                <text
                  x={labelW - 12}
                  y={cy}
                  dy="0.32em"
                  textAnchor="end"
                  className="fill-muted-foreground text-xs"
                >
                  {d.label}
                </text>
                <path d={barPath(labelW, cy - barH / 2, w, barH)} fill="var(--chart-1)" />
                <text
                  x={labelW + w + 8}
                  y={cy}
                  dy="0.32em"
                  className="fill-foreground text-xs font-medium tabular-nums"
                >
                  {formatTip(d.value)}
                </text>
                {/* Hit target: the whole row, larger than the bar itself. */}
                <rect
                  x={0}
                  y={rowH * i}
                  width={width}
                  height={rowH}
                  fill="transparent"
                  tabIndex={0}
                  role="img"
                  aria-label={`${d.label}: ${formatValue(d.value)}`}
                  onPointerEnter={() => setActive(i)}
                  onPointerLeave={() => setActive(null)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                  className="outline-none"
                />
              </g>
            );
          })}
          <line
            x1={labelW}
            x2={labelW}
            y1={4}
            y2={height - 4}
            stroke="var(--chart-axis)"
            shapeRendering="crispEdges"
          />
        </svg>
      )}

      {a && active !== null && (
        <div
          className="pointer-events-none absolute z-10 min-w-36 rounded-lg border border-border bg-surface px-3 py-2 text-xs shadow-lg shadow-black/5 dark:shadow-black/40"
          style={{
            left: Math.min(labelW + x(a.value) / 2, width - 150),
            top: active > data.length / 2 ? rowH * active - 56 : rowH * (active + 1) - 4,
          }}
        >
          <p className="text-muted-foreground">{a.label}</p>
          <p className="mt-1 flex items-center gap-2">
            <span aria-hidden className="size-2 rounded-[2px] bg-chart-1" />
            <span className="text-muted-foreground">{seriesName}</span>
            <span className="ml-auto font-semibold text-foreground tabular-nums">
              {formatValue(a.value)}
            </span>
          </p>
        </div>
      )}
    </div>
  );
}
