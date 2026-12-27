export const OVERVIEW_RANGES = ["7d", "30d", "90d"] as const;
export type OverviewRange = (typeof OVERVIEW_RANGES)[number];

export interface Kpi {
  id: string;
  label: string;
  value: number;
  /** How to render `value`. */
  format: "currency" | "number" | "percent";
  /** Change vs. the previous period, in percent. */
  delta: number;
  /** Whether an increase is good (revenue) or bad (churn). */
  positiveIsGood: boolean;
}

export interface TimePoint {
  date: string;
  value: number;
}

export interface CategoryPoint {
  label: string;
  value: number;
}

export interface ActivityItem {
  id: string;
  actor: string;
  action: string;
  target: string;
  at: string;
}

export interface OverviewData {
  range: OverviewRange;
  kpis: Kpi[];
  revenue: TimePoint[];
  signupsByChannel: CategoryPoint[];
  activity: ActivityItem[];
}
