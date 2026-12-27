import { Settings, UserPlus, Users } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { AreaChart } from "@/components/charts/AreaChart";
import { BarChart } from "@/components/charts/BarChart";
import { ChartCard } from "@/components/charts/ChartCard";
import { Card, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/spinner";
import { ErrorState, PageHeader } from "@/components/ui/states";
import { useAuth } from "@/features/auth/auth-context";
import { cn, format } from "@/lib/utils";
import { useOverview } from "./api";
import { RecentActivity } from "./components/RecentActivity";
import { StatCard, StatCardSkeleton } from "./components/StatCard";
import { OVERVIEW_RANGES, type OverviewRange } from "./types";

const RANGE_LABEL: Record<OverviewRange, string> = {
  "7d": "7 days",
  "30d": "30 days",
  "90d": "90 days",
};

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export function OverviewPage() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const rangeParam = params.get("range") as OverviewRange | null;
  const range: OverviewRange =
    rangeParam && OVERVIEW_RANGES.includes(rangeParam) ? rangeParam : "30d";
  const { data, isPending, isError, error, refetch, isPlaceholderData } = useOverview(range);
  const firstName = user?.name.split(" ")[0];

  return (
    <>
      <PageHeader
        documentTitle="Overview"
        title={`${greeting()}${firstName ? `, ${firstName}` : ""}`}
        description="Here’s what’s happening with your workspace."
        actions={
          <div
            role="group"
            aria-label="Date range"
            className="inline-flex rounded-lg border border-border bg-surface p-0.5 shadow-xs"
          >
            {OVERVIEW_RANGES.map((r) => (
              <button
                key={r}
                type="button"
                aria-pressed={r === range}
                onClick={() => setParams(r === "30d" ? {} : { range: r }, { replace: true })}
                className={cn(
                  "h-8 rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
                  r === range && "bg-primary-soft text-primary-text hover:text-primary-text",
                )}
              >
                {r.toUpperCase()}
              </button>
            ))}
          </div>
        }
      />

      {isError && !data ? (
        <Card>
          <ErrorState description={error.message} onRetry={() => void refetch()} />
        </Card>
      ) : (
        <div
          className={cn(
            "grid gap-4 transition-opacity lg:gap-6",
            isPlaceholderData && "opacity-70",
          )}
        >
          <section aria-label="Key metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {isPending
              ? Array.from({ length: 4 }, (_, i) => <StatCardSkeleton key={i} />)
              : data.kpis.map((kpi) => (
                  <StatCard key={kpi.id} kpi={kpi} rangeLabel={RANGE_LABEL[range]} />
                ))}
          </section>

          <div className="grid gap-4 lg:grid-cols-3 lg:gap-6">
            <ChartCard
              className="lg:col-span-2"
              title="Revenue"
              description={`Daily revenue, last ${RANGE_LABEL[range]}`}
              table={{
                columns: ["Date", "Revenue"],
                rows: (data?.revenue ?? []).map((p) => [
                  format.date(p.date),
                  format.currency(p.value),
                ]),
              }}
            >
              {isPending ? (
                <Skeleton className="h-[260px] w-full" />
              ) : (
                <AreaChart
                  data={data.revenue}
                  label={`Daily revenue, last ${RANGE_LABEL[range]}`}
                  seriesName="Revenue"
                  formatValue={format.currency}
                  formatAxis={format.currencyCompact}
                  formatDate={format.shortDate}
                />
              )}
            </ChartCard>

            <ChartCard
              title="New users by channel"
              description={`Sign-ups, last ${RANGE_LABEL[range]}`}
              table={{
                columns: ["Channel", "Sign-ups"],
                rows: (data?.signupsByChannel ?? []).map((d) => [d.label, format.number(d.value)]),
              }}
            >
              {isPending ? (
                <Skeleton className="h-[260px] w-full" />
              ) : (
                <BarChart
                  data={data.signupsByChannel}
                  label={`New users by channel, last ${RANGE_LABEL[range]}`}
                  seriesName="Sign-ups"
                  formatValue={format.number}
                  formatTip={format.number}
                />
              )}
            </ChartCard>
          </div>

          <div className="grid gap-4 lg:grid-cols-3 lg:gap-6">
            <div className="lg:col-span-2">
              <RecentActivity items={data?.activity} isLoading={isPending} />
            </div>
            <Card className="self-start">
              <CardHeader title="Quick actions" description="Common tasks" />
              <ul className="grid gap-1 p-3">
                {[
                  {
                    to: "/users/new",
                    label: "Add a user",
                    hint: "Invite a teammate",
                    icon: UserPlus,
                  },
                  {
                    to: "/users",
                    label: "Manage users",
                    hint: "Roles, status, access",
                    icon: Users,
                  },
                  {
                    to: "/settings",
                    label: "Settings",
                    hint: "Profile & preferences",
                    icon: Settings,
                  },
                ].map(({ to, label, hint, icon: Icon }) => (
                  <li key={to}>
                    <Link
                      to={to}
                      className="flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-surface-muted"
                    >
                      <span className="flex size-9 items-center justify-center rounded-lg bg-primary-soft text-primary-text">
                        <Icon className="size-4" aria-hidden />
                      </span>
                      <span className="text-sm">
                        <span className="block font-medium">{label}</span>
                        <span className="block text-muted-foreground">{hint}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      )}
    </>
  );
}
