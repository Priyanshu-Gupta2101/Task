import { Trash2 } from "lucide-react";
import { useState } from "react";
import { groupByDay } from "../../lib/aggregate";
import { categoryLabel } from "../../lib/categories";
import { formatDayHeading } from "../../lib/dates";
import { convert, formatMoney } from "../../lib/money";
import type { CurrencyCode, Transaction } from "../../lib/types";
import { Button, IconButton } from "../../components/ui/Button";
import { CategoryChip } from "../../components/CategoryIcon";

const PAGE = 25;

interface TransactionListProps {
  transactions: Transaction[];
  currency: CurrencyCode;
  onEdit: (tx: Transaction) => void;
  onDelete: (tx: Transaction) => void;
}

export function TransactionList({ transactions, currency, onEdit, onDelete }: TransactionListProps) {
  const [limit, setLimit] = useState(PAGE);
  const visible = transactions.slice(0, limit);
  const groups = groupByDay(visible, currency);

  return (
    <div>
      <ol className="divide-y divide-line" aria-label="Transactions by day">
        {groups.map((group) => (
          <li key={group.date} className="py-1">
            <div className="flex items-baseline justify-between gap-3 px-5 pt-3 pb-1 sm:px-6">
              <h3 className="text-xs font-semibold tracking-wide text-muted uppercase">
                <time dateTime={group.date}>{formatDayHeading(group.date)}</time>
              </h3>
              <span className="text-xs text-muted tabular-nums">
                <span className="sr-only">Day total </span>
                {formatMoney(group.net, currency, { signDisplay: "exceptZero", trimZeroFraction: true })}
              </span>
            </div>
            <ul>
              {group.transactions.map((tx) => (
                <TransactionRow key={tx.id} tx={tx} currency={currency} onEdit={onEdit} onDelete={onDelete} />
              ))}
            </ul>
          </li>
        ))}
      </ol>
      {transactions.length > limit && (
        <div className="border-t border-line px-5 py-4 text-center sm:px-6">
          <Button onClick={() => setLimit((l) => l + PAGE)}>
            Show more ({transactions.length - limit} remaining)
          </Button>
        </div>
      )}
    </div>
  );
}

function TransactionRow({
  tx,
  currency,
  onEdit,
  onDelete,
}: {
  tx: Transaction;
  currency: CurrencyCode;
  onEdit: (tx: Transaction) => void;
  onDelete: (tx: Transaction) => void;
}) {
  const income = tx.type === "income";
  const title = tx.note || categoryLabel(tx.category);
  const amount = formatMoney(income ? tx.amount : -tx.amount, tx.currency, { signDisplay: "exceptZero" });
  const converted =
    tx.currency !== currency ? formatMoney(convert(tx.amount, tx.currency, currency), currency) : null;

  return (
    <li className="flex items-center gap-1 pr-3 transition-colors hover:bg-surface-2/60 sm:pr-4">
      <button
        type="button"
        onClick={() => onEdit(tx)}
        aria-label={`${title}, ${categoryLabel(tx.category)}, ${income ? "income" : "expense"} ${amount}. Edit`}
        className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-lg py-2.5 pr-2 pl-5 text-left sm:pl-6"
      >
        <CategoryChip category={tx.category} income={income} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-ink">{title}</span>
          <span className="block truncate text-xs text-muted">{categoryLabel(tx.category)}</span>
        </span>
        <span className="text-right">
          <span className={`block text-sm font-semibold tabular-nums whitespace-nowrap ${income ? "text-good" : "text-ink"}`}>
            {amount}
          </span>
          {converted && <span className="block text-xs text-muted tabular-nums whitespace-nowrap">≈ {converted}</span>}
        </span>
      </button>
      <div className="hidden shrink-0 sm:flex">
        <IconButton label={`Delete ${title}`} onClick={() => onDelete(tx)} className="hover:text-bad">
          <Trash2 size={16} aria-hidden />
        </IconButton>
      </div>
    </li>
  );
}
