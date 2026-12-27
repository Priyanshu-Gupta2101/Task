import type { ReactNode } from "react";
import type { Product } from "../data/types";
import { formatPrice, scoreLabel } from "../lib/catalog";
import BrandMark from "./BrandMark";
import DealButton from "./DealButton";
import { CheckIcon, MinusIcon } from "./Icons";
import StarRating from "./StarRating";

interface CompareTableProps {
  products: Product[];
  onOutbound: (name: string) => void;
}

function YesNo({ value, label }: { value: boolean; label?: string }) {
  return value ? (
    <span className="inline-flex items-center gap-1.5 text-good">
      <CheckIcon width={18} height={18} />
      <span className="text-ink">{label ?? "Yes"}</span>
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 text-muted">
      <MinusIcon width={18} height={18} />
      No
    </span>
  );
}

export default function CompareTable({ products, onOutbound }: CompareTableProps) {
  const rows: { label: string; render: (p: Product) => ReactNode }[] = [
    {
      label: "Our score",
      render: (p) => (
        <div className="flex flex-col gap-1">
          <span className="font-display text-2xl font-semibold text-ink">
            {p.score.toFixed(1)}
            <span className="ml-1.5 font-sans text-sm font-medium text-muted">{scoreLabel(p.score)}</span>
          </span>
          <StarRating score={p.score} size="sm" />
        </div>
      ),
    },
    { label: "Best for", render: (p) => p.bestFor },
    {
      label: "Starting price",
      render: (p) => (
        <>
          <span className="font-semibold text-ink">{formatPrice(p.priceFrom)}</span>/mo
        </>
      ),
    },
    { label: "Free plan", render: (p) => <YesNo value={p.freePlan} /> },
    {
      label: "Free trial",
      render: (p) => <YesNo value={p.trialDays > 0} label={`${p.trialDays} days`} />,
    },
    { label: "Standout feature", render: (p) => p.highlights[0] },
  ];

  return (
    <section id="compare" aria-labelledby="compare-title" className="scroll-mt-20">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id="compare-title" className="font-display text-3xl font-semibold tracking-tight">
            Top 3 at a glance
          </h2>
          <p className="mt-1 text-muted">Our highest-scoring builders, side by side.</p>
        </div>
      </div>

      {/* Mobile: stacked summary cards */}
      <ol className="grid gap-3 md:hidden">
        {products.map((p, i) => (
          <li
            key={p.id}
            className={`rounded-2xl border bg-white p-4 ${i === 0 ? "border-accent ring-1 ring-accent" : "border-line"}`}
          >
            <div className="flex items-center gap-3">
              <BrandMark brand={p.brand} size={44} />
              <div className="min-w-0 flex-1">
                {i === 0 && (
                  <span className="block text-xs font-semibold tracking-wide text-accent uppercase">
                    Top pick
                  </span>
                )}
                <h3 className="font-display text-lg leading-tight font-semibold">{p.name}</h3>
                <StarRating score={p.score} size="sm" />
              </div>
              <span aria-hidden="true" className="font-display text-2xl font-semibold tabular-nums">
                {p.score.toFixed(1)}
              </span>
            </div>
            <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-line pt-3 text-sm">
              <div>
                <dt className="text-xs text-muted">From</dt>
                <dd className="font-semibold">{formatPrice(p.priceFrom)}/mo</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Free plan</dt>
                <dd className="font-semibold">{p.freePlan ? "Yes" : "No"}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Free trial</dt>
                <dd className="font-semibold">{p.trialDays > 0 ? `${p.trialDays} days` : "None"}</dd>
              </div>
            </dl>
            <DealButton
              slug={p.id}
              name={p.name}
              onOutbound={onOutbound}
              variant={i === 0 ? "primary" : "secondary"}
              className="mt-3 w-full"
            />
          </li>
        ))}
      </ol>

      {/* Tablet & desktop: full table */}
      <div
        role="region"
        aria-labelledby="compare-title"
        tabIndex={0}
        className="hidden overflow-x-auto rounded-2xl border border-line bg-white md:block"
      >
        <table className="w-full min-w-[44rem] border-collapse text-left text-[15px]">
          <caption className="sr-only">Comparison of the top three website builders</caption>
          <thead>
            <tr className="border-b border-line">
              <td className="w-44 p-4" />
              {products.map((p, i) => (
                <th key={p.id} scope="col" className={`p-4 align-bottom ${i === 0 ? "bg-accent-soft/60" : ""}`}>
                  <div className="flex items-center gap-3">
                    <BrandMark brand={p.brand} size={40} />
                    <div>
                      {i === 0 && (
                        <span className="block text-xs font-semibold tracking-wide text-accent uppercase">
                          Top pick
                        </span>
                      )}
                      <span className="font-display text-lg font-semibold text-ink">{p.name}</span>
                    </div>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-b border-line last:border-0">
                <th scope="row" className="p-4 text-sm font-semibold text-muted">
                  {row.label}
                </th>
                {products.map((p, i) => (
                  <td key={p.id} className={`p-4 align-top text-ink-soft ${i === 0 ? "bg-accent-soft/60" : ""}`}>
                    {row.render(p)}
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <td className="p-4" />
              {products.map((p, i) => (
                <td key={p.id} className={`p-4 ${i === 0 ? "bg-accent-soft/60" : ""}`}>
                  <DealButton
                    slug={p.id}
                    name={p.name}
                    onOutbound={onOutbound}
                    variant={i === 0 ? "primary" : "secondary"}
                    className="w-full"
                  />
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
