import { Search, X } from "lucide-react";
import { useId } from "react";
import { isFiltered, type Filters } from "../../lib/aggregate";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, isCategoryId } from "../../lib/categories";
import { formatMonth } from "../../lib/dates";
import type { MonthKey } from "../../lib/types";
import { Button } from "../../components/ui/Button";
import { Segmented } from "../../components/ui/Segmented";

interface FilterBarProps {
  filters: Filters;
  months: MonthKey[];
  onChange: (next: Filters) => void;
  onReset: () => void;
  resultCount: number;
}

/** One filter row, above everything it scopes. */
export function FilterBar({ filters, months, onChange, onReset, resultCount }: FilterBarProps) {
  const id = useId();
  const set = <K extends keyof Filters>(key: K, value: Filters[K]) => onChange({ ...filters, [key]: value });

  return (
    <section aria-label="Filters" className="flex flex-col gap-3 lg:flex-row lg:items-end">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-[minmax(10rem,12rem)_minmax(10rem,13rem)_auto] lg:contents">
        <div className="lg:w-48">
          <label htmlFor={`${id}-month`} className="mb-1.5 block text-xs font-medium text-ink-2">
            Period
          </label>
          <select
            id={`${id}-month`}
            className="field-control"
            value={filters.month}
            onChange={(e) => set("month", e.target.value)}
          >
            {months.map((m) => (
              <option key={m} value={m}>
                {formatMonth(m)}
              </option>
            ))}
            <option value="all">All time</option>
          </select>
        </div>
        <div className="lg:w-52">
          <label htmlFor={`${id}-cat`} className="mb-1.5 block text-xs font-medium text-ink-2">
            Category
          </label>
          <select
            id={`${id}-cat`}
            className="field-control"
            value={filters.category}
            onChange={(e) => {
              const v = e.target.value;
              set("category", isCategoryId(v) ? v : "all");
            }}
          >
            <option value="all">All categories</option>
            <optgroup label="Spending">
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </optgroup>
            <optgroup label="Income">
              {INCOME_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </optgroup>
          </select>
        </div>
        <div className="col-span-2 sm:col-span-1">
          <span className="mb-1.5 block text-xs font-medium text-ink-2" aria-hidden>
            Type
          </span>
          <Segmented
            label="Transaction type"
            className="sm:w-64"
            value={filters.type}
            onChange={(v) => set("type", v)}
            options={[
              { value: "all", label: "All" },
              { value: "income", label: "Income" },
              { value: "expense", label: "Expenses" },
            ]}
          />
        </div>
      </div>
      <div className="flex min-w-0 flex-1 items-end gap-2">
        <div className="relative min-w-0 flex-1">
          <label htmlFor={`${id}-q`} className="mb-1.5 block text-xs font-medium text-ink-2">
            Search
          </label>
          <Search
            size={16}
            className="pointer-events-none absolute bottom-3 left-3 text-muted"
            aria-hidden
          />
          <input
            id={`${id}-q`}
            type="search"
            className="field-control pl-9"
            placeholder="Notes or categories"
            value={filters.query}
            onChange={(e) => set("query", e.target.value)}
            autoComplete="off"
          />
        </div>
        {isFiltered({ ...filters, month: "all" }) && (
          <Button variant="ghost" icon={<X size={16} aria-hidden />} onClick={onReset}>
            Clear
          </Button>
        )}
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {resultCount} {resultCount === 1 ? "transaction" : "transactions"} match
      </p>
    </section>
  );
}
