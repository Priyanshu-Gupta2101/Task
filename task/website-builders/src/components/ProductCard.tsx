import { useId, useState } from "react";
import type { Badge, Product } from "../data/types";
import { formatPrice } from "../lib/catalog";
import BrandMark from "./BrandMark";
import DealButton from "./DealButton";
import ScoreBadge from "./ScoreBadge";
import {
  CheckIcon,
  ChevronDownIcon,
  DiamondIcon,
  FeatherIcon,
  MinusIcon,
  TrophyIcon,
} from "./Icons";

const VISIBLE_HIGHLIGHTS = 3;

const BADGE_STYLES: Record<Badge["tone"], { cls: string; Icon: typeof TrophyIcon }> = {
  top: { cls: "bg-gold-soft text-[#7a4f00] ring-[#f5d48a]", Icon: TrophyIcon },
  value: { cls: "bg-[#e3f6ee] text-good ring-[#a7e0c8]", Icon: DiamondIcon },
  editor: { cls: "bg-[#fdece4] text-[#a3360b] ring-[#f6c3a8]", Icon: FeatherIcon },
};

interface ProductCardProps {
  product: Product;
  position: number;
  onOutbound: (name: string) => void;
}

export default function ProductCard({ product, position, onOutbound }: ProductCardProps) {
  const [expanded, setExpanded] = useState(false);
  const panelId = `${product.id}-details`;
  const titleId = useId();
  const isTopPick = product.rank === 1;
  const visible = product.highlights.slice(0, VISIBLE_HIGHLIGHTS);
  const extra = product.highlights.slice(VISIBLE_HIGHLIGHTS);
  const badge = product.badge ? BADGE_STYLES[product.badge.tone] : null;

  return (
    <article
      id={product.id}
      aria-labelledby={titleId}
      className={`animate-rise scroll-mt-24 overflow-hidden rounded-2xl border bg-white transition-shadow hover:shadow-lg hover:shadow-ink/5 ${
        isTopPick ? "border-accent shadow-md shadow-accent/10 ring-1 ring-accent" : "border-line"
      }`}
    >
      {isTopPick && (
        <div className="flex items-center gap-2 bg-accent px-5 py-2 text-sm font-semibold text-white sm:px-6">
          <TrophyIcon width={16} height={16} />
          Our top pick for 2026
        </div>
      )}

      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-5 p-5 [grid-template-areas:'brand_score'_'body_body'_'cta_cta'] sm:p-6 lg:grid-cols-[8.5rem_minmax(0,1fr)_12.5rem] lg:gap-x-8 lg:[grid-template-areas:'brand_body_score'_'brand_body_cta']">
        {/* Rank + logo */}
        <div className="flex items-center gap-3 [grid-area:brand] lg:flex-col lg:items-center lg:gap-4 lg:border-r lg:border-line lg:pr-6">
          <span
            className={`grid size-9 shrink-0 place-items-center rounded-full font-display text-base font-semibold tabular-nums lg:self-start ${
              isTopPick ? "bg-accent text-white" : "bg-paper text-ink ring-1 ring-line"
            }`}
          >
            <span className="sr-only">Position </span>
            {position}
          </span>
          <BrandMark brand={product.brand} size={64} />
          <span className="hidden text-center text-xs text-muted lg:block">
            From <span className="font-semibold text-ink">{formatPrice(product.priceFrom)}</span>/mo
          </span>
        </div>

        {/* Score */}
        <div className="self-start [grid-area:score] lg:row-span-1">
          <ScoreBadge score={product.score} highlight={isTopPick} />
        </div>

        {/* Body */}
        <div className="min-w-0 [grid-area:body]">
          {product.badge && badge && (
            <span
              className={`mb-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${badge.cls}`}
            >
              <badge.Icon width={14} height={14} />
              {product.badge.label}
            </span>
          )}
          <h3 id={titleId} className="font-display text-2xl font-semibold tracking-tight text-ink">
            {product.name}
          </h3>
          <p className="mt-1 font-medium text-ink-soft">{product.tagline}</p>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">{product.summary}</p>

          <h4 className="mt-5 text-xs font-semibold tracking-[0.12em] text-ink uppercase">
            Main highlights
          </h4>
          <ul className="mt-2 space-y-1.5 text-[15px] text-ink-soft">
            {visible.map((h) => (
              <li key={h} className="flex gap-2">
                <CheckIcon width={18} height={18} className="mt-0.5 shrink-0 text-good" />
                {h}
              </li>
            ))}
          </ul>

          <div id={panelId} hidden={!expanded} className="animate-rise">
            {extra.length > 0 && (
              <ul className="mt-1.5 space-y-1.5 text-[15px] text-ink-soft">
                {extra.map((h) => (
                  <li key={h} className="flex gap-2">
                    <CheckIcon width={18} height={18} className="mt-0.5 shrink-0 text-good" />
                    {h}
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-5 grid gap-4 rounded-xl bg-paper p-4 sm:grid-cols-2">
              <div>
                <h4 className="text-sm font-semibold text-good">Pros</h4>
                <ul className="mt-2 space-y-1 text-sm text-ink-soft">
                  {product.pros.map((p) => (
                    <li key={p} className="flex gap-2">
                      <CheckIcon width={16} height={16} className="mt-0.5 shrink-0 text-good" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-bad">Cons</h4>
                <ul className="mt-2 space-y-1 text-sm text-ink-soft">
                  {product.cons.map((c) => (
                    <li key={c} className="flex gap-2">
                      <MinusIcon width={16} height={16} className="mt-0.5 shrink-0 text-bad" />
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-muted">Best for</dt>
                <dd className="font-medium text-ink">{product.bestFor}</dd>
              </div>
              <div>
                <dt className="text-muted">Free plan</dt>
                <dd className="font-medium text-ink">{product.freePlan ? "Yes" : "No"}</dd>
              </div>
              <div>
                <dt className="text-muted">Free trial</dt>
                <dd className="font-medium text-ink">
                  {product.trialDays > 0 ? `${product.trialDays} days` : "—"}
                </dd>
              </div>
            </dl>
          </div>

          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={panelId}
            onClick={() => setExpanded((v) => !v)}
            className="mt-4 inline-flex items-center gap-1 rounded-md text-[15px] font-semibold text-accent hover:text-accent-strong hover:underline"
          >
            {expanded ? "Show less" : "Show more"}
            <span className="sr-only"> about {product.name}</span>
            <ChevronDownIcon
              width={18}
              height={18}
              className={`transition-transform ${expanded ? "rotate-180" : ""}`}
            />
          </button>
        </div>

        {/* CTA */}
        <div className="flex flex-col gap-2 self-end [grid-area:cta]">
          <DealButton slug={product.id} name={product.name} onOutbound={onOutbound} className="w-full" />
          <p className="text-center text-xs text-muted">
            <span className="lg:hidden">
              From <span className="font-semibold text-ink">{formatPrice(product.priceFrom)}</span>/mo ·{" "}
            </span>
            on {product.name.toLowerCase().replace(/\s+/g, "")}.example
          </p>
        </div>
      </div>
    </article>
  );
}
