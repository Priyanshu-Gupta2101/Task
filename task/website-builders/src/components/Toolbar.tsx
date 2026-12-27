import type { Category, CategoryId, SortKey } from "../data/types";
import { ChevronDownIcon } from "./Icons";

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "relevance", label: "Top relevant" },
  { value: "rating", label: "Highest rated" },
  { value: "name", label: "Name (A–Z)" },
];

interface ToolbarProps {
  categories: Category[];
  category: CategoryId | "all";
  counts: Record<CategoryId | "all", number>;
  onCategoryChange: (c: CategoryId | "all") => void;
  sort: SortKey;
  onSortChange: (s: SortKey) => void;
}

export default function Toolbar({
  categories,
  category,
  counts,
  onCategoryChange,
  sort,
  onSortChange,
}: ToolbarProps) {
  const tabs: { id: CategoryId | "all"; label: string }[] = [
    { id: "all", label: "All builders" },
    ...categories,
  ];

  return (
    <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
      <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const active = tab.id === category;
          return (
            <button
              key={tab.id}
              type="button"
              aria-pressed={active}
              onClick={() => onCategoryChange(tab.id)}
              className={`inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors ${
                active
                  ? "border-ink bg-ink text-white"
                  : "border-line bg-white text-ink-soft hover:border-ink-soft hover:text-ink"
              }`}
            >
              {tab.label}
              <span
                className={`rounded-full px-1.5 text-xs tabular-nums ${
                  active ? "bg-white/20 text-white" : "bg-paper text-muted"
                }`}
              >
                <span className="sr-only">(</span>
                {counts[tab.id]}
                <span className="sr-only">{counts[tab.id] === 1 ? " result)" : " results)"}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <label htmlFor="sort" className="text-sm font-medium whitespace-nowrap text-muted">
          Sort by
        </label>
        <div className="relative">
          <select
            id="sort"
            value={sort}
            onChange={(e) => onSortChange(e.target.value as SortKey)}
            className="h-10 appearance-none rounded-lg border border-line bg-white pr-10 pl-3 text-sm font-medium text-ink hover:border-ink-soft focus:border-accent"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <ChevronDownIcon
            width={16}
            height={16}
            className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted"
          />
        </div>
      </div>
    </div>
  );
}
