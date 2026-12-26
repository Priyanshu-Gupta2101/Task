import type { CategoryId, Product, SortKey } from "../data/types";

export function scoreLabel(score: number): string {
  if (score >= 9.5) return "Exceptional";
  if (score >= 9) return "Excellent";
  if (score >= 8.5) return "Very good";
  return "Good";
}

export function matchesQuery(product: Product, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack = [
    product.name,
    product.tagline,
    product.summary,
    product.bestFor,
    ...product.highlights,
  ]
    .join(" ")
    .toLowerCase();
  return q.split(/\s+/).every((term) => haystack.includes(term));
}

const comparators: Record<SortKey, (a: Product, b: Product) => number> = {
  relevance: (a, b) => a.rank - b.rank,
  rating: (a, b) => b.score - a.score || a.rank - b.rank,
  name: (a, b) => a.name.localeCompare(b.name),
};

export function selectProducts(
  list: Product[],
  { query, category, sort }: { query: string; category: CategoryId | "all"; sort: SortKey },
): Product[] {
  return list
    .filter((p) => category === "all" || p.categories.includes(category))
    .filter((p) => matchesQuery(p, query))
    .sort(comparators[sort]);
}

export function formatPrice(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
  }).format(value);
}
