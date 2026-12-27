import { useState, type ReactNode } from "react";
import { BarChart3, Table2 } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface ChartCardProps {
  title: string;
  description?: ReactNode;
  /** The chart itself. */
  children: ReactNode;
  /** Same data as rows for the accessible table view. */
  table: { columns: [string, string]; rows: Array<[string, string]> };
  className?: string;
}

/** Card wrapper that adds a Chart / Table view switch (the table is the accessible fallback). */
export function ChartCard({ title, description, children, table, className }: ChartCardProps) {
  const [view, setView] = useState<"chart" | "table">("chart");
  const btn = (v: "chart" | "table", label: string, icon: ReactNode) => (
    <button
      type="button"
      aria-pressed={view === v}
      onClick={() => setView(v)}
      className={cn(
        "inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground [&_svg]:size-4",
        view === v && "bg-surface text-foreground shadow-xs",
      )}
      title={label}
    >
      {icon}
      <span className="sr-only">{label}</span>
    </button>
  );

  return (
    <Card className={className}>
      <CardHeader
        title={title}
        description={description}
        actions={
          <div className="flex rounded-lg bg-surface-muted p-0.5" role="group" aria-label="View">
            {btn("chart", "Chart view", <BarChart3 aria-hidden />)}
            {btn("table", "Table view", <Table2 aria-hidden />)}
          </div>
        }
      />
      <CardContent className="pt-4">
        {view === "chart" ? (
          children
        ) : (
          <div className="max-h-[260px] overflow-auto rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-surface-muted">
                <tr>
                  {table.columns.map((c, i) => (
                    <th
                      key={c}
                      scope="col"
                      className={cn(
                        "px-3 py-2 text-left text-xs font-medium text-muted-foreground",
                        i === 1 && "text-right",
                      )}
                    >
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.rows.map(([k, v]) => (
                  <tr key={k} className="border-t border-border">
                    <td className="px-3 py-1.5">{k}</td>
                    <td className="px-3 py-1.5 text-right tabular-nums">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
