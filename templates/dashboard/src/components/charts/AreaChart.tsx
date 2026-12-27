import { useId, useState, type KeyboardEvent, type PointerEvent } from "react";
import { linear, niceTicks, useElementWidth } from "./scale";

export interface AreaPoint {
  date: string;
  value: number;
}

interface AreaChartProps {
  data: AreaPoint[];
  /** Accessible summary, e.g. "Revenue per day, last 30 days". */
  label: string;
  /** Name shown in the tooltip, e.g. "Revenue". */
  seriesName: string;
  formatValue: (v: number) => string;
  formatAxis?: (v: number) => string;
  formatDate: (iso: string) => string;
  height?: number;
}

const M = { top: 12, right: 12, bottom: 28, left: 48 };

/**
 * Single-series area chart in plain SVG. 2px line, ~10% wash, hairline grid,
 * crosshair + tooltip on hover, arrow-key navigation when focused.
 */
export function AreaChart({
  data,
  label,
  seriesName,
  formatValue,
  formatAxis = formatValue,
  formatDate,
  height = 260,
}: AreaChartProps) {
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);
  const gradientId = useId();

  const innerW = Math.max(0, width - M.left - M.right);
  const innerH = height - M.top - M.bottom;
  const max = Math.max(...data.map((d) => d.value), 0);
  const ticks = niceTicks(max, 4);
  const yMax = ticks[ticks.length - 1] ?? 1;
  const x = linear([0, Math.max(1, data.length - 1)], [0, innerW]);
  const y = linear([0, yMax], [innerH, 0]);

  const line = data
    .map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(d.value).toFixed(1)}`)
    .join("");
  const area = data.length ? `${line}L${x(data.length - 1)},${innerH}L0,${innerH}Z` : "";

  // Roughly one x label per 90px, always including the last point.
  const every = Math.max(1, Math.ceil(data.length / Math.max(2, Math.floor(innerW / 90))));
  const xLabels = data
    .map((d, i) => ({ i, d }))
    .filter(({ i }) => (data.length - 1 - i) % every === 0);

  const onPointerMove = (e: PointerEvent<SVGRectElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const i = Math.round((px / Math.max(1, rect.width)) * (data.length - 1));
    setActive(Math.max(0, Math.min(data.length - 1, i)));
  };

  const onKeyDown = (e: KeyboardEvent<SVGSVGElement>) => {
    if (!data.length) return;
    const last = data.length - 1;
    const map: Record<string, number> = {
      ArrowRight: Math.min(last, (active ?? -1) + 1),
      ArrowLeft: Math.max(0, (active ?? last + 1) - 1),
      Home: 0,
      End: last,
    };
    if (e.key in map) {
      e.preventDefault();
      setActive(map[e.key]!);
    } else if (e.key === "Escape") setActive(null);
  };

  const a = active !== null ? data[active] : undefined;
  const ax = active !== null ? x(active) + M.left : 0;
  const tooltipLeft = ax > width - 160;
  const lastIdx = data.length - 1;

  return (
    <div ref={ref} className="relative w-full select-none" style={{ height }}>
      {width > 0 && (
        <svg
          width={width}
          height={height}
          role="img"
          aria-label={`${label}. Use arrow keys to read values.`}
          tabIndex={0}
          onKeyDown={onKeyDown}
          onBlur={() => setActive(null)}
          className="block rounded-md focus-visible:outline-2"
        >
          <defs>
            <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="var(--chart-1)" stopOpacity="0.14" />
              <stop offset="100%" stopColor="var(--chart-1)" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <g transform={`translate(${M.left},${M.top})`}>
            {ticks.map((t) => (
              <g key={t} transform={`translate(0,${y(t)})`}>
                <line
                  x1={0}
                  x2={innerW}
                  stroke={t === 0 ? "var(--chart-axis)" : "var(--chart-grid)"}
                  shapeRendering="crispEdges"
                />
                <text
                  x={-10}
                  dy="0.32em"
                  textAnchor="end"
                  className="fill-chart-label text-[11px] tabular-nums"
                >
                  {formatAxis(t)}
                </text>
              </g>
            ))}
            {xLabels.map(({ i, d }) => (
              <text
                key={d.date}
                x={x(i)}
                y={innerH + 18}
                textAnchor={i === lastIdx ? "end" : i === 0 ? "start" : "middle"}
                className="fill-chart-label text-[11px]"
              >
                {formatDate(d.date)}
              </text>
            ))}

            <path d={area} fill={`url(#${gradientId})`} />
            <path
              d={line}
              fill="none"
              stroke="var(--chart-1)"
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
            />

            {a && active !== null && (
              <g aria-hidden>
                <line
                  x1={x(active)}
                  x2={x(active)}
                  y1={0}
                  y2={innerH}
                  stroke="var(--chart-axis)"
                  shapeRendering="crispEdges"
                />
                <circle
                  cx={x(active)}
                  cy={y(a.value)}
                  r={4.5}
                  fill="var(--chart-1)"
                  stroke="var(--surface)"
                  strokeWidth={2}
                />
              </g>
            )}
            {active === null && data.length > 0 && (
              <circle
                cx={x(lastIdx)}
                cy={y(data[lastIdx]!.value)}
                r={4}
                fill="var(--chart-1)"
                stroke="var(--surface)"
                strokeWidth={2}
              />
            )}

            <rect
              width={innerW}
              height={innerH}
              fill="transparent"
              onPointerMove={onPointerMove}
              onPointerDown={onPointerMove}
              onPointerLeave={() => setActive(null)}
            />
          </g>
        </svg>
      )}

      {a && (
        <div
          role="status"
          className="pointer-events-none absolute top-2 z-10 min-w-32 rounded-lg border border-border bg-surface px-3 py-2 text-xs shadow-lg shadow-black/5 dark:shadow-black/40"
          style={tooltipLeft ? { right: width - ax + 12 } : { left: ax + 12 }}
        >
          <p className="text-muted-foreground">{formatDate(a.date)}</p>
          <p className="mt-1 flex items-center gap-2">
            <span aria-hidden className="h-0.5 w-3 rounded-full bg-chart-1" />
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
