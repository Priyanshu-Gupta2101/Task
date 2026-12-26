import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/spinner";
import { cn, format } from "@/lib/utils";
import type { Kpi } from "../types";

function formatKpi(kpi: Kpi) {
  if (kpi.format === "currency") return format.currency(kpi.value);
  if (kpi.format === "percent") return format.percent(kpi.value);
  return format.number(kpi.value);
}

export function StatCard({ kpi, rangeLabel }: { kpi: Kpi; rangeLabel: string }) {
  const up = kpi.delta >= 0;
  const good = up === kpi.positiveIsGood;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <Card className="p-5">
      <p className="text-sm font-medium text-muted-foreground">{kpi.label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-tight sm:text-[1.75rem]">
        {formatKpi(kpi)}
      </p>
      <p className="mt-2 flex flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground">
        <span
          className={cn(
            "inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-medium",
            good ? "bg-success-soft text-success" : "bg-danger-soft text-danger",
          )}
        >
          <Icon className="size-3.5" aria-hidden />
          <span className="sr-only">{up ? "Up" : "Down"}</span>
          {Math.abs(kpi.delta).toFixed(1)}%
        </span>
        vs. previous {rangeLabel}
      </p>
    </Card>
  );
}

export function StatCardSkeleton() {
  return (
    <Card className="p-5">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="mt-3 h-8 w-32" />
      <Skeleton className="mt-3 h-4 w-40" />
    </Card>
  );
}
