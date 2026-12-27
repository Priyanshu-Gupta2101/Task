import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ChevronsUpDown } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/spinner";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { cn, format } from "@/lib/utils";

export interface Column<T> {
  /** Unique id; also the sort key sent to `onSortChange`. */
  id: string;
  header: string;
  cell: (row: T) => ReactNode;
  sortable?: boolean;
  /** Hide on small screens to keep the table readable on mobile. */
  hideBelow?: "sm" | "md" | "lg";
  align?: "left" | "right";
  className?: string;
}

export interface SortState {
  id: string;
  desc: boolean;
}

export interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[] | undefined;
  getRowId: (row: T) => string;
  /** Accessible table name (rendered visually hidden). */
  caption: string;

  isLoading?: boolean;
  /** Background refetch (e.g. changing page) — keeps old rows visible, dimmed. */
  isFetching?: boolean;
  error?: unknown;
  onRetry?: () => void;

  sort?: SortState | null;
  onSortChange?: (sort: SortState | null) => void;

  page?: number;
  pageSize?: number;
  total?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: number[];

  /** Render per-row actions (e.g. a dropdown menu) in a trailing column. */
  rowActions?: (row: T) => ReactNode;
  emptyState?: ReactNode;
}

const hideClass = {
  sm: "hidden sm:table-cell",
  md: "hidden md:table-cell",
  lg: "hidden lg:table-cell",
};

/**
 * Generic, controlled data table. It renders whatever it is given and reports sort/page
 * changes upward, so it works the same for server-side (API) or client-side data.
 */
export function DataTable<T>({
  columns,
  rows,
  getRowId,
  caption,
  isLoading,
  isFetching,
  error,
  onRetry,
  sort,
  onSortChange,
  page = 1,
  pageSize = 10,
  total,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50],
  rowActions,
  emptyState,
}: DataTableProps<T>) {
  const colCount = columns.length + (rowActions ? 1 : 0);
  const pageCount = total !== undefined ? Math.max(1, Math.ceil(total / pageSize)) : 1;
  const showError = Boolean(error) && !rows?.length;

  const toggleSort = (id: string) => {
    if (!onSortChange) return;
    if (sort?.id !== id) onSortChange({ id, desc: false });
    else if (!sort.desc) onSortChange({ id, desc: true });
    else onSortChange(null);
  };

  return (
    <div>
      <div className="relative overflow-x-auto">
        {isFetching && !isLoading && (
          <div
            aria-hidden
            className="absolute inset-x-0 top-0 z-10 h-0.5 animate-pulse bg-brand/70"
          />
        )}
        <table
          className={cn("w-full border-collapse text-sm", isFetching && !isLoading && "opacity-70")}
          aria-busy={isLoading || isFetching || undefined}
        >
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="border-b border-border bg-surface-muted/50">
              {columns.map((col) => {
                const active = sort?.id === col.id;
                const ariaSort = active ? (sort.desc ? "descending" : "ascending") : undefined;
                return (
                  <th
                    key={col.id}
                    scope="col"
                    aria-sort={col.sortable ? (ariaSort ?? "none") : undefined}
                    className={cn(
                      "h-10 px-4 text-left text-xs font-medium tracking-wide whitespace-nowrap text-muted-foreground uppercase",
                      col.align === "right" && "text-right",
                      col.hideBelow && hideClass[col.hideBelow],
                      col.className,
                    )}
                  >
                    {col.sortable && onSortChange ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(col.id)}
                        className={cn(
                          "-mx-1.5 inline-flex items-center gap-1 rounded px-1.5 py-1 uppercase hover:text-foreground",
                          active && "text-foreground",
                        )}
                      >
                        {col.header}
                        {active ? (
                          sort.desc ? (
                            <ArrowDown className="size-3.5" aria-hidden />
                          ) : (
                            <ArrowUp className="size-3.5" aria-hidden />
                          )
                        ) : (
                          <ChevronsUpDown className="size-3.5 opacity-50" aria-hidden />
                        )}
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                );
              })}
              {rowActions && (
                <th scope="col" className="w-12 px-4">
                  <span className="sr-only">Actions</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {isLoading &&
              Array.from({ length: Math.min(pageSize, 8) }, (_, i) => (
                <tr key={`sk-${i}`} className="border-b border-border last:border-0">
                  {columns.map((col) => (
                    <td
                      key={col.id}
                      className={cn("h-14 px-4", col.hideBelow && hideClass[col.hideBelow])}
                    >
                      <Skeleton className="h-4 w-[70%] max-w-40" />
                    </td>
                  ))}
                  {rowActions && <td className="px-4" />}
                </tr>
              ))}

            {!isLoading && showError && (
              <tr>
                <td colSpan={colCount}>
                  <ErrorState
                    title="Couldn’t load data"
                    description={error instanceof Error ? error.message : undefined}
                    onRetry={onRetry}
                  />
                </td>
              </tr>
            )}

            {!isLoading && !showError && rows?.length === 0 && (
              <tr>
                <td colSpan={colCount}>
                  {emptyState ?? (
                    <EmptyState title="No results" description="Nothing to show yet." />
                  )}
                </td>
              </tr>
            )}

            {!isLoading &&
              !showError &&
              rows?.map((row) => (
                <tr
                  key={getRowId(row)}
                  className="border-b border-border transition-colors last:border-0 hover:bg-surface-muted/50"
                >
                  {columns.map((col) => (
                    <td
                      key={col.id}
                      className={cn(
                        "h-14 px-4 py-2.5 align-middle",
                        col.align === "right" && "text-right tabular-nums",
                        col.hideBelow && hideClass[col.hideBelow],
                        col.className,
                      )}
                    >
                      {col.cell(row)}
                    </td>
                  ))}
                  {rowActions && <td className="px-4 text-right">{rowActions(row)}</td>}
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {onPageChange && total !== undefined && total > 0 && (
        <nav
          aria-label="Pagination"
          className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3 text-sm"
        >
          <p className="text-muted-foreground" aria-live="polite">
            <span className="hidden sm:inline">Showing </span>
            <span className="font-medium text-foreground tabular-nums">
              {format.number((page - 1) * pageSize + 1)}–
              {format.number(Math.min(page * pageSize, total))}
            </span>{" "}
            of{" "}
            <span className="font-medium text-foreground tabular-nums">{format.number(total)}</span>
          </p>
          <div className="flex items-center gap-2">
            {onPageSizeChange && (
              <label className="hidden items-center gap-2 text-muted-foreground sm:flex">
                Rows
                <select
                  value={pageSize}
                  onChange={(e) => onPageSizeChange(Number(e.target.value))}
                  className="h-8 rounded-md border border-border bg-surface px-2 text-foreground"
                >
                  {pageSizeOptions.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <span className="px-1 text-muted-foreground tabular-nums">
              {page} / {pageCount}
            </span>
            <Button
              variant="secondary"
              size="icon-sm"
              onClick={() => onPageChange(page - 1)}
              disabled={page <= 1}
              aria-label="Previous page"
            >
              <ChevronLeft aria-hidden />
            </Button>
            <Button
              variant="secondary"
              size="icon-sm"
              onClick={() => onPageChange(page + 1)}
              disabled={page >= pageCount}
              aria-label="Next page"
            >
              <ChevronRight aria-hidden />
            </Button>
          </div>
        </nav>
      )}
    </div>
  );
}
