import { useState, type ReactNode } from "react";
import { Segmented } from "../../components/ui/Segmented";

interface ChartCardProps {
  title: string;
  subtitle: ReactNode;
  chart: ReactNode;
  table: ReactNode;
  /** Shown instead of chart/table when there is nothing to plot. */
  empty?: ReactNode;
  className?: string;
}

/** Every chart ships with a table-view twin so no value is gated behind hover. */
export function ChartCard({ title, subtitle, chart, table, empty, className = "" }: ChartCardProps) {
  const [view, setView] = useState<"chart" | "table">("chart");
  return (
    <section className={`card flex flex-col p-5 sm:p-6 ${className}`} aria-label={title}>
      <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-semibold tracking-tight">{title}</h2>
          <p className="mt-0.5 text-sm text-ink-2">{subtitle}</p>
        </div>
        {!empty && (
          <Segmented
            label={`${title} view`}
            size="sm"
            className="w-36"
            value={view}
            onChange={setView}
            options={[
              { value: "chart", label: "Chart" },
              { value: "table", label: "Table" },
            ]}
          />
        )}
      </header>
      <div className="min-w-0 flex-1">{empty ?? (view === "chart" ? chart : table)}</div>
    </section>
  );
}

export function DataTable({
  caption,
  columns,
  rows,
}: {
  caption: string;
  columns: readonly string[];
  rows: readonly (readonly ReactNode[])[];
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-line text-left text-xs text-muted">
            {columns.map((c, i) => (
              <th key={c} scope="col" className={`py-2 font-medium ${i > 0 ? "text-right" : ""}`}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r} className="border-b border-line last:border-0">
              {row.map((cell, i) =>
                i === 0 ? (
                  <th key={i} scope="row" className="py-2 pr-3 text-left font-medium">
                    {cell}
                  </th>
                ) : (
                  <td key={i} className="py-2 pl-3 text-right tabular-nums text-ink-2">
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
