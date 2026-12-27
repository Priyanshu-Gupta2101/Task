import { useId, useState, type FormEvent } from "react";
import { EXPENSE_CATEGORIES } from "../../lib/categories";
import { convert, currencySymbol, parseAmount, toDecimalString } from "../../lib/money";
import type { Budget, CurrencyCode, ExpenseCategory } from "../../lib/types";
import { Button } from "../../components/ui/Button";
import { Dialog } from "../../components/ui/Dialog";
import { Field } from "../../components/ui/Field";

interface BudgetDialogProps {
  open: boolean;
  editing: Budget | null;
  existing: readonly ExpenseCategory[];
  currency: CurrencyCode;
  onClose: () => void;
  onSave: (budget: Budget) => void;
  onRemove: (category: ExpenseCategory) => void;
}

export function BudgetDialog(props: BudgetDialogProps) {
  return (
    <Dialog
      open={props.open}
      onClose={props.onClose}
      title={props.editing ? "Edit budget" : "New budget"}
      description="A monthly spending limit for one category."
    >
      {props.open && <BudgetForm key={props.editing?.category ?? "new"} {...props} />}
    </Dialog>
  );
}

function BudgetForm({ editing, existing, currency, onClose, onSave, onRemove }: BudgetDialogProps) {
  const id = useId();
  const available = EXPENSE_CATEGORIES.filter((c) => c.id === editing?.category || !existing.includes(c.id));
  const [category, setCategory] = useState<ExpenseCategory>(editing?.category ?? available[0]?.id ?? "groceries");
  const [amount, setAmount] = useState(
    editing ? toDecimalString(convert(editing.amount, editing.currency, currency), currency) : "",
  );
  const [error, setError] = useState<string>();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = parseAmount(amount, currency);
    if (parsed === null) {
      setError("Enter a monthly limit greater than zero.");
      document.getElementById(`${id}-amount`)?.focus();
      return;
    }
    onSave({ category, amount: parsed, currency });
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Field id={`${id}-category`} label="Category">
        <select
          id={`${id}-category`}
          className="field-control"
          value={category}
          disabled={Boolean(editing)}
          onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
        >
          {available.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </Field>
      <Field id={`${id}-amount`} label="Monthly limit" error={error}>
        <div className="relative">
          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted" aria-hidden>
            {currencySymbol(currency)}
          </span>
          <input
            id={`${id}-amount`}
            data-autofocus
            inputMode="decimal"
            autoComplete="off"
            className="field-control pl-8 tabular-nums"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-amount-msg` : undefined}
          />
        </div>
      </Field>
      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:items-center">
        {editing && (
          <Button
            variant="ghost"
            className="text-bad hover:text-bad sm:mr-auto"
            onClick={() => onRemove(editing.category)}
          >
            Remove budget
          </Button>
        )}
        <div className="flex flex-col-reverse gap-2 sm:ml-auto sm:flex-row">
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary">
            Save budget
          </Button>
        </div>
      </div>
    </form>
  );
}
