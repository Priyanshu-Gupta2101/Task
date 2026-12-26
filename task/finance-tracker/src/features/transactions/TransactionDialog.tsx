import { useId, useState, type FormEvent } from "react";
import { categoriesFor, categoryType } from "../../lib/categories";
import { isValidISODate, todayISO } from "../../lib/dates";
import { CURRENCIES, CURRENCY_CODES, currencySymbol, parseAmount, toDecimalString } from "../../lib/money";
import type { CategoryId, CurrencyCode, Transaction, TxType } from "../../lib/types";
import type { TransactionDraft } from "../../store/reducer";
import { Button } from "../../components/ui/Button";
import { Dialog } from "../../components/ui/Dialog";
import { Field } from "../../components/ui/Field";
import { Segmented } from "../../components/ui/Segmented";

interface TransactionDialogProps {
  open: boolean;
  /** Transaction being edited, or null when adding. */
  editing: Transaction | null;
  defaultCurrency: CurrencyCode;
  onClose: () => void;
  onSubmit: (draft: TransactionDraft) => void;
  onDelete: (tx: Transaction) => void;
}

export function TransactionDialog(props: TransactionDialogProps) {
  const { open, editing, onClose } = props;
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={editing ? "Edit transaction" : "Add transaction"}
      description={editing ? "Update the details and save." : "Record money in or out of your accounts."}
    >
      {/* Keyed so each opening starts from fresh form state */}
      {open && <TransactionForm key={editing?.id ?? "new"} {...props} />}
    </Dialog>
  );
}

const NOTE_MAX = 120;

function TransactionForm({ editing, defaultCurrency, onClose, onSubmit, onDelete }: TransactionDialogProps) {
  const id = useId();
  const [type, setType] = useState<TxType>(editing?.type ?? "expense");
  const [currency, setCurrency] = useState<CurrencyCode>(editing?.currency ?? defaultCurrency);
  const [amount, setAmount] = useState(editing ? toDecimalString(editing.amount, editing.currency) : "");
  const [category, setCategory] = useState<CategoryId>(editing?.category ?? "groceries");
  const [date, setDate] = useState(editing?.date ?? todayISO());
  const [note, setNote] = useState(editing?.note ?? "");
  const [errors, setErrors] = useState<Partial<Record<"amount" | "date", string>>>({});

  const changeType = (next: TxType) => {
    setType(next);
    if (categoryType(category) !== next) setCategory(categoriesFor(next)[0]!.id);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = parseAmount(amount, currency);
    const nextErrors: typeof errors = {};
    if (parsed === null) nextErrors.amount = "Enter an amount greater than zero, with up to 2 decimals.";
    if (!isValidISODate(date)) nextErrors.date = "Choose a valid date.";
    setErrors(nextErrors);
    if (parsed === null || nextErrors.date) {
      document.getElementById(nextErrors.amount ? `${id}-amount` : `${id}-date`)?.focus();
      return;
    }
    onSubmit({ type, amount: parsed, currency, category, date, note: note.trim() });
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Segmented
        label="Type"
        value={type}
        onChange={changeType}
        options={[
          { value: "expense", label: "Expense" },
          { value: "income", label: "Income" },
        ]}
      />

      <div className="grid grid-cols-[1fr_6.5rem] gap-3">
        <Field id={`${id}-amount`} label="Amount" error={errors.amount}>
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
              aria-invalid={errors.amount ? true : undefined}
              aria-describedby={errors.amount ? `${id}-amount-msg` : undefined}
              required
            />
          </div>
        </Field>
        <Field id={`${id}-currency`} label="Currency">
          <select
            id={`${id}-currency`}
            className="field-control"
            value={currency}
            onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
          >
            {CURRENCY_CODES.map((code) => (
              <option key={code} value={code} title={CURRENCIES[code].name}>
                {code}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field id={`${id}-category`} label="Category">
          <select
            id={`${id}-category`}
            className="field-control"
            value={category}
            onChange={(e) => setCategory(e.target.value as CategoryId)}
          >
            {categoriesFor(type).map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </Field>
        <Field id={`${id}-date`} label="Date" error={errors.date}>
          <input
            id={`${id}-date`}
            type="date"
            className="field-control"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            aria-invalid={errors.date ? true : undefined}
            aria-describedby={errors.date ? `${id}-date-msg` : undefined}
            required
          />
        </Field>
      </div>

      <Field id={`${id}-note`} label="Note" hint={`Optional · ${note.length}/${NOTE_MAX}`}>
        <input
          id={`${id}-note`}
          className="field-control"
          placeholder={type === "income" ? "e.g. Invoice #42 paid" : "e.g. Weekly groceries"}
          maxLength={NOTE_MAX}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          aria-describedby={`${id}-note-msg`}
        />
      </Field>

      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:items-center">
        {editing && (
          <Button variant="ghost" className="text-bad hover:text-bad sm:mr-auto" onClick={() => onDelete(editing)}>
            Delete
          </Button>
        )}
        <div className="flex flex-col-reverse gap-2 sm:ml-auto sm:flex-row">
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary">
            {editing ? "Save changes" : "Add transaction"}
          </Button>
        </div>
      </div>
    </form>
  );
}
