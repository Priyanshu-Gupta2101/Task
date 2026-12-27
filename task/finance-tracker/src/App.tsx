import { BarChart3, FilterX, Inbox, PieChart, Plus, RotateCcw } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { AppHeader } from "./components/AppHeader";
import { Toast, type ToastMessage } from "./components/Toast";
import { Button } from "./components/ui/Button";
import { ConfirmDialog } from "./components/ui/ConfirmDialog";
import { EmptyState } from "./components/ui/EmptyState";
import { BudgetDialog } from "./features/budgets/BudgetDialog";
import { BudgetPanel } from "./features/budgets/BudgetPanel";
import { CashflowChart, CashflowTable } from "./features/charts/CashflowChart";
import { ChartCard } from "./features/charts/ChartCard";
import { SpendingByCategory, SpendingTable } from "./features/charts/SpendingByCategory";
import { useDashboardData } from "./features/dashboard/useDashboardData";
import { DataPanel } from "./features/data/DataPanel";
import { SummaryCards } from "./features/summary/SummaryCards";
import { FilterBar } from "./features/transactions/FilterBar";
import { TransactionDialog } from "./features/transactions/TransactionDialog";
import { TransactionList } from "./features/transactions/TransactionList";
import { useTheme } from "./hooks/useTheme";
import { DEFAULT_FILTERS, isFiltered, type Filters } from "./lib/aggregate";
import { categoryLabel } from "./lib/categories";
import { importCSV, toCSV } from "./lib/csv";
import { formatMonth, monthKeyOf, todayISO } from "./lib/dates";
import { CURRENCIES, formatMoney } from "./lib/money";
import { createSeedState } from "./lib/seed";
import type { Budget, ExpenseCategory, Transaction } from "./lib/types";
import type { TransactionDraft } from "./store/reducer";
import { useLedger } from "./store/useLedger";

type TxDialog = { mode: "closed" } | { mode: "add" } | { mode: "edit"; tx: Transaction };
type BudgetDialogState = { open: false } | { open: true; editing: Budget | null };
type Confirm = { kind: "delete"; tx: Transaction } | { kind: "reset" } | { kind: "clear" } | null;

const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `tx-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export function App() {
  const { state, dispatch } = useLedger();
  const { theme, toggle } = useTheme();
  const [filters, setFilters] = useState<Filters>(() => ({
    ...DEFAULT_FILTERS,
    month: monthKeyOf(todayISO()),
  }));
  const [txDialog, setTxDialog] = useState<TxDialog>({ mode: "closed" });
  const [budgetDialog, setBudgetDialog] = useState<BudgetDialogState>({ open: false });
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastSeq = useRef(0);

  const data = useDashboardData(state, filters);
  const { currency } = state;

  const notify = useCallback((text: string, action?: ToastMessage["action"]) => {
    toastSeq.current += 1;
    setToast({ id: toastSeq.current, text, action });
  }, []);
  const dismissToast = useCallback(() => setToast(null), []);

  const resetFilters = () => setFilters((f) => ({ ...DEFAULT_FILTERS, month: f.month }));
  const periodLabel =
    filters.month === "all"
      ? "All time"
      : filters.month === data.currentMonth
        ? `${formatMonth(filters.month)} · month to date`
        : formatMonth(filters.month);

  // ---- Transactions -------------------------------------------------------
  const submitTransaction = (draft: TransactionDraft) => {
    if (txDialog.mode === "edit") {
      dispatch({ type: "transaction/update", id: txDialog.tx.id, draft });
      notify("Changes saved");
    } else {
      dispatch({ type: "transaction/add", draft, id: newId(), createdAt: Date.now() });
      const month = monthKeyOf(draft.date);
      notify(
        filters.month !== "all" && month !== filters.month
          ? `Added to ${formatMonth(month)}`
          : `${draft.type === "income" ? "Income" : "Expense"} added`,
        filters.month !== "all" && month !== filters.month
          ? { label: "View", run: () => setFilters((f) => ({ ...f, month })) }
          : undefined,
      );
    }
    setTxDialog({ mode: "closed" });
  };

  const deleteTransaction = (tx: Transaction) => {
    dispatch({ type: "transaction/delete", id: tx.id });
    notify(`Deleted “${tx.note || categoryLabel(tx.category)}”`, {
      label: "Undo",
      run: () => dispatch({ type: "transaction/import", items: [tx] }),
    });
  };

  // ---- Data ---------------------------------------------------------------
  const exportCSV = () => {
    const sorted = [...state.transactions].sort((x, y) => x.date.localeCompare(y.date) || x.createdAt - y.createdAt);
    const blob = new Blob([toCSV(sorted)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `kosha-transactions-${todayISO()}.csv`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify(`Exported ${sorted.length} transactions`);
  };

  const importFile = async (file: File) => {
    if (file.size > 2_000_000) {
      notify("That file is too large (max 2 MB).");
      return;
    }
    const result = importCSV(await file.text(), currency);
    const now = Date.now();
    const items = result.transactions.map((t, i) => ({ ...t, id: newId(), createdAt: now + i }));
    if (items.length) {
      dispatch({ type: "transaction/import", items });
      setFilters((f) => ({ ...f, month: "all" }));
    }
    const skipped = result.errors.length ? ` · ${result.errors[0]}` : "";
    notify(items.length ? `Imported ${items.length} transactions${skipped}` : `Nothing imported${skipped}`);
  };

  const editingBudget = (category: ExpenseCategory) =>
    state.budgets.find((b) => b.category === category) ?? null;

  const hasAny = state.transactions.length > 0;

  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-accent px-4 py-2 text-accent-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <AppHeader
        currency={currency}
        onCurrencyChange={(c) => {
          dispatch({ type: "currency/set", currency: c });
          notify(`Showing totals in ${CURRENCIES[c].name}s`);
        }}
        theme={theme}
        onToggleTheme={toggle}
        onAdd={() => setTxDialog({ mode: "add" })}
      />

      <main id="main" className="mx-auto max-w-7xl space-y-5 px-4 pt-6 pb-16 sm:px-6 lg:space-y-6 lg:px-8 lg:pt-8">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-[28px]">Overview</h1>
            <p className="mt-1 text-sm text-ink-2">{periodLabel}</p>
          </div>
        </div>

        <FilterBar
          filters={filters}
          months={data.months}
          onChange={setFilters}
          onReset={resetFilters}
          resultCount={data.filtered.length}
        />

        <SummaryCards
          current={data.summary}
          previous={data.previous}
          previousLabel={data.previousLabel}
          currency={currency}
        />

        <div className="grid gap-5 lg:grid-cols-12 lg:gap-6">
          <ChartCard
            className="lg:col-span-7"
            title="Income vs expenses"
            subtitle={
              filters.month === "all"
                ? "Monthly totals · select a month to focus"
                : `Monthly totals · ${formatMonth(filters.month, "short")} highlighted`
            }
            empty={
              data.cashflow.every((p) => p.income === 0 && p.expenses === 0) ? (
                <EmptyState
                  compact
                  icon={<BarChart3 size={20} />}
                  title={hasAny ? "Nothing matches" : "Nothing to chart yet"}
                >
                  {hasAny
                    ? "No transactions match the current category, type or search."
                    : "Add a few transactions to see your monthly cash flow."}
                </EmptyState>
              ) : undefined
            }
            chart={
              <CashflowChart
                points={data.cashflow}
                currency={currency}
                highlight={filters.month === "all" ? null : filters.month}
                onSelectMonth={(month) => setFilters((f) => ({ ...f, month: f.month === month ? "all" : month }))}
              />
            }
            table={<CashflowTable points={data.cashflow} currency={currency} />}
          />
          <ChartCard
            className="lg:col-span-5"
            title="Spending by category"
            subtitle={
              data.categories.length
                ? `${formatMoney(
                    data.categories.reduce((s, c) => s + c.amount, 0),
                    currency,
                    { trimZeroFraction: true },
                  )} spent · ${filters.month === "all" ? "all time" : formatMonth(filters.month, "short")}`
                : periodLabel
            }
            empty={
              data.categories.length === 0 ? (
                <EmptyState compact icon={<PieChart size={20} />} title="No spending here">
                  {filters.type === "income"
                    ? "You’re filtering to income only."
                    : "No expenses match this period and search."}
                </EmptyState>
              ) : undefined
            }
            chart={
              <SpendingByCategory
                totals={data.categories}
                currency={currency}
                selected={filters.category}
                onSelect={(category) =>
                  setFilters((f) => ({ ...f, category: f.category === category ? "all" : category }))
                }
              />
            }
            table={<SpendingTable totals={data.categories} currency={currency} />}
          />
        </div>

        <div className="grid items-start gap-5 lg:grid-cols-12 lg:gap-6">
          <section className="card overflow-hidden lg:col-span-8" aria-labelledby="tx-title">
            <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
              <div>
                <h2 id="tx-title" className="text-base font-semibold tracking-tight">
                  Transactions
                </h2>
                <p className="mt-0.5 text-sm text-ink-2">
                  {data.filtered.length} {data.filtered.length === 1 ? "entry" : "entries"} · {periodLabel}
                </p>
              </div>
              <Button size="sm" icon={<Plus size={16} aria-hidden />} onClick={() => setTxDialog({ mode: "add" })}>
                Add
              </Button>
            </header>
            {!hasAny ? (
              <EmptyState
                icon={<Inbox size={20} />}
                title="Your ledger is empty"
                actions={
                  <>
                    <Button variant="primary" icon={<Plus size={16} aria-hidden />} onClick={() => setTxDialog({ mode: "add" })}>
                      Add transaction
                    </Button>
                    <Button icon={<RotateCcw size={16} aria-hidden />} onClick={() => setConfirm({ kind: "reset" })}>
                      Load demo data
                    </Button>
                  </>
                }
              >
                Add your first income or expense, or import a CSV from your bank.
              </EmptyState>
            ) : data.filtered.length === 0 ? (
              <EmptyState
                icon={<FilterX size={20} />}
                title="No transactions match"
                actions={
                  <>
                    {isFiltered({ ...filters, month: "all" }) && <Button onClick={resetFilters}>Clear filters</Button>}
                    {filters.month !== "all" && (
                      <Button onClick={() => setFilters((f) => ({ ...f, month: "all" }))}>Show all time</Button>
                    )}
                  </>
                }
              >
                Try a different period, category or search term.
              </EmptyState>
            ) : (
              <TransactionList
                key={JSON.stringify(filters)}
                transactions={data.filtered}
                currency={currency}
                onEdit={(tx) => setTxDialog({ mode: "edit", tx })}
                onDelete={(tx) => setConfirm({ kind: "delete", tx })}
              />
            )}
          </section>

          <aside className="space-y-5 lg:col-span-4 lg:space-y-6" aria-label="Budgets and data">
            <BudgetPanel
              statuses={data.budgetsForMonth}
              month={data.budgetMonth}
              currency={currency}
              canAdd={state.budgets.length < 12}
              onAdd={() => setBudgetDialog({ open: true, editing: null })}
              onEdit={(category) => setBudgetDialog({ open: true, editing: editingBudget(category) })}
            />
            <DataPanel
              canExport={hasAny}
              onExport={exportCSV}
              onImportFile={(file) => void importFile(file)}
              onReset={() => setConfirm({ kind: "reset" })}
              onClear={() => setConfirm({ kind: "clear" })}
            />
          </aside>
        </div>

        <footer className="border-t border-line pt-6 text-xs text-muted">
          <p>
            Kosha is a demo product. Data lives in your browser’s local storage. Cross-currency totals use fixed
            indicative rates (1 USD = ₹84.50, 1 EUR = ₹91.20).
          </p>
        </footer>
      </main>

      <TransactionDialog
        open={txDialog.mode !== "closed"}
        editing={txDialog.mode === "edit" ? txDialog.tx : null}
        defaultCurrency={currency}
        onClose={() => setTxDialog({ mode: "closed" })}
        onSubmit={submitTransaction}
        onDelete={(tx) => {
          setTxDialog({ mode: "closed" });
          setConfirm({ kind: "delete", tx });
        }}
      />

      <BudgetDialog
        open={budgetDialog.open}
        editing={budgetDialog.open ? budgetDialog.editing : null}
        existing={state.budgets.map((b) => b.category)}
        currency={currency}
        onClose={() => setBudgetDialog({ open: false })}
        onSave={(budget) => {
          dispatch({ type: "budget/set", budget });
          setBudgetDialog({ open: false });
          notify(`${categoryLabel(budget.category)} budget saved`);
        }}
        onRemove={(category) => {
          dispatch({ type: "budget/remove", category });
          setBudgetDialog({ open: false });
          notify(`${categoryLabel(category)} budget removed`);
        }}
      />

      <ConfirmDialog
        open={confirm?.kind === "delete"}
        title="Delete transaction?"
        description={
          confirm?.kind === "delete"
            ? `“${confirm.tx.note || categoryLabel(confirm.tx.category)}” will be removed from your ledger.`
            : ""
        }
        confirmLabel="Delete"
        destructive
        onConfirm={() => confirm?.kind === "delete" && deleteTransaction(confirm.tx)}
        onClose={() => setConfirm(null)}
      />
      <ConfirmDialog
        open={confirm?.kind === "reset"}
        title="Reset demo data?"
        description="This replaces every transaction and budget with six fresh months of sample data."
        confirmLabel="Reset data"
        destructive={hasAny}
        onConfirm={() => {
          dispatch({ type: "ledger/reset", state: createSeedState() });
          setFilters({ ...DEFAULT_FILTERS, month: monthKeyOf(todayISO()) });
          notify("Demo data restored");
        }}
        onClose={() => setConfirm(null)}
      />
      <ConfirmDialog
        open={confirm?.kind === "clear"}
        title="Start with an empty ledger?"
        description="All transactions and budgets in this browser will be removed. Export a CSV first if you want a copy."
        confirmLabel="Remove everything"
        destructive
        onConfirm={() => {
          dispatch({ type: "ledger/clear" });
          setFilters({ ...DEFAULT_FILTERS, month: monthKeyOf(todayISO()) });
          notify("Ledger cleared");
        }}
        onClose={() => setConfirm(null)}
      />

      <Toast toast={toast} onDismiss={dismissToast} />
    </>
  );
}
