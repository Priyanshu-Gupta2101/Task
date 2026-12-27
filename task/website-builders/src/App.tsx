import { useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import { categories, products } from "./data/products";
import { deals } from "./data/deals";
import type { CategoryId, SortKey } from "./data/types";
import { matchesQuery, selectProducts } from "./lib/catalog";
import Header from "./components/Header";
import PageIntro from "./components/PageIntro";
import Toolbar from "./components/Toolbar";
import ProductCard from "./components/ProductCard";
import EmptyState from "./components/EmptyState";
import CompareTable from "./components/CompareTable";
import Methodology from "./components/Methodology";
import RelatedDeals from "./components/RelatedDeals";
import Newsletter from "./components/Newsletter";
import Footer from "./components/Footer";
import Toast from "./components/Toast";

type Filter = CategoryId | "all";

const topThree = [...products].sort((a, b) => b.score - a.score).slice(0, 3);

export default function App() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Filter>("all");
  const [sort, setSort] = useState<SortKey>("relevance");
  const [toast, setToast] = useState<string | null>(null);
  const deferredQuery = useDeferredValue(query);

  const results = useMemo(
    () => selectProducts(products, { query: deferredQuery, category, sort }),
    [deferredQuery, category, sort],
  );

  const counts = useMemo(() => {
    const matching = products.filter((p) => matchesQuery(p, deferredQuery));
    const out = { all: matching.length } as Record<Filter, number>;
    for (const c of categories) out[c.id] = matching.filter((p) => p.categories.includes(c.id)).length;
    return out;
  }, [deferredQuery]);

  const onOutbound = useCallback((name: string) => {
    setToast(`Demo link — this would take you to ${name}'s partner offer.`);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(t);
  }, [toast]);

  const resetFilters = () => {
    setQuery("");
    setCategory("all");
  };

  const categoryLabel = categories.find((c) => c.id === category)?.label;

  return (
    <div id="top">
      <a
        href="#reviews"
        className="sr-only z-50 rounded-md bg-accent px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to reviews
      </a>
      <Header query={query} onQueryChange={setQuery} />

      <main>
        <PageIntro />

        <div className="container-page mt-12 space-y-20">
          <CompareTable products={topThree} onOutbound={onOutbound} />

          <section id="reviews" aria-labelledby="reviews-title" className="scroll-mt-20">
            <h2 id="reviews-title" className="font-display text-3xl font-semibold tracking-tight">
              Our ranked reviews
            </h2>
            <p className="mt-1 mb-6 text-muted">
              Filter by what you&rsquo;re building, or search for a feature.
            </p>

            <Toolbar
              categories={categories}
              category={category}
              counts={counts}
              onCategoryChange={setCategory}
              sort={sort}
              onSortChange={setSort}
            />

            <p className="mt-5 text-sm text-muted" aria-live="polite" aria-atomic="true">
              Showing <span className="font-semibold text-ink">{results.length}</span> of{" "}
              {products.length} builders
              {categoryLabel && (
                <>
                  {" "}
                  in <span className="font-semibold text-ink">{categoryLabel}</span>
                </>
              )}
              {deferredQuery.trim() && (
                <>
                  {" "}
                  matching &ldquo;<span className="font-semibold text-ink">{deferredQuery.trim()}</span>&rdquo;
                </>
              )}
            </p>

            <div className="mt-4">
              {results.length === 0 ? (
                <EmptyState query={deferredQuery.trim()} onReset={resetFilters} />
              ) : (
                <ol className="space-y-5">
                  {results.map((p, i) => (
                    <li key={p.id}>
                      <ProductCard product={p} position={i + 1} onOutbound={onOutbound} />
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </section>

          <Methodology />
          <RelatedDeals deals={deals} onOutbound={onOutbound} />
          <Newsletter />
        </div>
      </main>

      <Footer />
      <Toast message={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
