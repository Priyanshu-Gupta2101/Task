import type { Budget, CurrencyCode, ExpenseCategory, LedgerState, Transaction } from "../lib/types";

export type TransactionDraft = Omit<Transaction, "id" | "createdAt">;

export type LedgerAction =
  | { type: "transaction/add"; draft: TransactionDraft; id: string; createdAt: number }
  | { type: "transaction/update"; id: string; draft: TransactionDraft }
  | { type: "transaction/delete"; id: string }
  | { type: "transaction/import"; items: Transaction[] }
  | { type: "budget/set"; budget: Budget }
  | { type: "budget/remove"; category: ExpenseCategory }
  | { type: "currency/set"; currency: CurrencyCode }
  | { type: "ledger/reset"; state: LedgerState }
  | { type: "ledger/clear" };

export function ledgerReducer(state: LedgerState, action: LedgerAction): LedgerState {
  switch (action.type) {
    case "transaction/add":
      return {
        ...state,
        transactions: [
          ...state.transactions,
          { ...action.draft, id: action.id, createdAt: action.createdAt },
        ],
      };
    case "transaction/update":
      return {
        ...state,
        transactions: state.transactions.map((tx) =>
          tx.id === action.id ? { ...tx, ...action.draft } : tx,
        ),
      };
    case "transaction/delete":
      return { ...state, transactions: state.transactions.filter((tx) => tx.id !== action.id) };
    case "transaction/import":
      return { ...state, transactions: [...state.transactions, ...action.items] };
    case "budget/set": {
      const others = state.budgets.filter((b) => b.category !== action.budget.category);
      return { ...state, budgets: [...others, action.budget] };
    }
    case "budget/remove":
      return { ...state, budgets: state.budgets.filter((b) => b.category !== action.category) };
    case "currency/set":
      return { ...state, currency: action.currency };
    case "ledger/reset":
      return { ...action.state, currency: state.currency };
    case "ledger/clear":
      return { ...state, transactions: [], budgets: [] };
  }
}

