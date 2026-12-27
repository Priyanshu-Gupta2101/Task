import type { CategoryId, ExpenseCategory, IncomeCategory, TxType } from "./types";

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  type: TxType;
}

export const EXPENSE_CATEGORIES: readonly { id: ExpenseCategory; label: string }[] = [
  { id: "housing", label: "Housing" },
  { id: "groceries", label: "Groceries" },
  { id: "dining", label: "Dining out" },
  { id: "transport", label: "Transport" },
  { id: "utilities", label: "Bills & utilities" },
  { id: "shopping", label: "Shopping" },
  { id: "health", label: "Health" },
  { id: "entertainment", label: "Entertainment" },
  { id: "subscriptions", label: "Subscriptions" },
  { id: "travel", label: "Travel" },
  { id: "education", label: "Education" },
  { id: "other-expense", label: "Other spending" },
];

export const INCOME_CATEGORIES: readonly { id: IncomeCategory; label: string }[] = [
  { id: "salary", label: "Salary" },
  { id: "freelance", label: "Freelance" },
  { id: "investments", label: "Investments" },
  { id: "refunds", label: "Refunds" },
  { id: "other-income", label: "Other income" },
];

const META = new Map<CategoryId, CategoryMeta>([
  ...EXPENSE_CATEGORIES.map((c) => [c.id, { ...c, type: "expense" as const }] as const),
  ...INCOME_CATEGORIES.map((c) => [c.id, { ...c, type: "income" as const }] as const),
]);

export function isCategoryId(value: string): value is CategoryId {
  return META.has(value as CategoryId);
}

export function categoryLabel(id: CategoryId): string {
  return META.get(id)?.label ?? id;
}

export function categoryType(id: CategoryId): TxType {
  return META.get(id)?.type ?? "expense";
}

export function categoriesFor(type: TxType) {
  return type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
}

/** Resolve a free-text label or id (as found in an imported CSV) to a category id. */
export function resolveCategory(input: string, type: TxType): CategoryId {
  const needle = input.trim().toLowerCase();
  for (const meta of META.values()) {
    if (meta.id === needle || meta.label.toLowerCase() === needle) return meta.id;
  }
  return type === "income" ? "other-income" : "other-expense";
}
