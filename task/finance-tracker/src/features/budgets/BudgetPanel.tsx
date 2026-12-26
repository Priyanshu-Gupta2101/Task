import { CircleCheck, Pencil, Plus, Target, TriangleAlert } from "lucide-react";
import type { BudgetStatus } from "../../lib/aggregate";
import { categoryLabel } from "../../lib/categories";
import { formatMonth } from "../../lib/dates";
import { formatMoney, formatPercent } from "../../lib/money";
import type { CurrencyCode, ExpenseCategory, MonthKey } from "../../lib/types";
import { Button, IconButton } from "../../components/ui/Button";
import { EmptyState } from "../../components/ui/EmptyState";
import { CategoryIcon } from "../../components/CategoryIcon";

interface BudgetPanelProps {
  statuses: BudgetStatus[];
  month: MonthKey;
  currency: CurrencyCode;
  canAdd: boolean;
  onAdd: () => void;
  onEdit: (category: ExpenseCategory) => void;
}

export function BudgetPanel({ statuses, month, currency, canAdd, onAdd, onEdit }: BudgetPanelProps) {
  const over = statuses.filter((s) => s.health === "over").length;
  const near = statuses.filter((s) => s.health === "near").length;
  const money = (v: number) => formatMoney(v, currency, { trimZeroFraction: true });

  return (
    <section className="card" aria-labelledby="budgets-title">
      <header className="flex items-start justify-between gap-3 px-5 pt-5 sm:px-6">
        <div>
          <h2 id="budgets-title" className="text-base font-semibold tracking-tight">
            Monthly budgets
          </h2>
          <p className="mt-0.5 text-sm text-ink-2">{formatMonth(month)}</p>
        </div>
        {canAdd && (
          <Button size="sm" icon={<Plus size={16} aria-hidden />} onClick={onAdd}>
            Add
          </Button>
        )}
      </header>

      {statuses.length === 0 ? (
        <EmptyState
          compact
          icon={<Target size={20} />}
          title="No budgets yet"
          actions={
            <Button size="sm" variant="primary" icon={<Plus size={16} aria-hidden />} onClick={onAdd}>
              Set a budget
            </Button>
          }
        >
          Set a monthly limit for a category and Kosha will warn you before you go over.
        </EmptyState>
      ) : (
        <>
          {(over > 0 || near > 0) && (
            <p
              className={`mx-5 mt-4 flex items-start gap-2 rounded-lg px-3 py-2 text-sm sm:mx-6 ${
                over > 0 ? "bg-status-critical/10 text-bad" : "bg-status-warning/15 text-warn"
              }`}
            >
              <TriangleAlert size={16} className="mt-0.5 shrink-0" aria-hidden />
              <span>
                {over > 0 && `${over} ${over === 1 ? "category is" : "categories are"} over budget`}
                {over > 0 && near > 0 && " · "}
                {near > 0 && `${near} close to the limit`}
              </span>
            </p>
          )}
          <ul className="mt-2 divide-y divide-line pb-2">
            {statuses.map((s) => (
              <li key={s.category} className="px-5 py-3 sm:px-6">
                <div className="flex items-center gap-3">
                  <span className="text-ink-2" aria-hidden>
                    <CategoryIcon category={s.category} size={16} />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">{categoryLabel(s.category)}</span>
                  <span className="text-sm tabular-nums">
                    <span className="font-semibold text-ink">{money(s.spent)}</span>
                    <span className="text-muted"> / {money(s.limit)}</span>
                  </span>
                  <IconButton label={`Edit ${categoryLabel(s.category)} budget`} onClick={() => onEdit(s.category)} className="-my-1 -mr-2 size-8">
                    <Pencil size={14} aria-hidden />
                  </IconButton>
                </div>
                <Meter status={s} />
                <BudgetNote status={s} money={money} />
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

/** Meter: fill carries severity, the track is a lighter step of the same ramp. */
function Meter({ status }: { status: BudgetStatus }) {
  const pct = Math.min(1, status.ratio);
  const fill =
    status.health === "over"
      ? "var(--status-critical)"
      : status.health === "near"
        ? "var(--status-warning)"
        : "var(--series-1)";
  return (
    <div
      role="meter"
      aria-label={`${categoryLabel(status.category)} budget used`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(status.ratio * 100)}
      aria-valuetext={`${formatPercent(status.ratio)} used`}
      className="mt-2 h-1.5 overflow-hidden rounded-full"
      style={{
        background:
          status.health === "ok" ? "var(--series-1-soft)" : `color-mix(in oklab, ${fill} 24%, var(--surface))`,
      }}
    >
      <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${pct * 100}%`, background: fill }} />
    </div>
  );
}

function BudgetNote({ status, money }: { status: BudgetStatus; money: (v: number) => string }) {
  if (status.health === "over") {
    return (
      <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-bad">
        <TriangleAlert size={13} aria-hidden />
        Over by {money(-status.remaining)}
      </p>
    );
  }
  if (status.health === "near") {
    return (
      <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-warn">
        <TriangleAlert size={13} aria-hidden />
        {formatPercent(status.ratio)} used · {money(status.remaining)} left
      </p>
    );
  }
  return (
    <p className="mt-1.5 flex items-center gap-1 text-xs text-muted">
      <CircleCheck size={13} className="text-good" aria-hidden />
      {money(status.remaining)} left
    </p>
  );
}
