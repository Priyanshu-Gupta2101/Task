import { useId } from "react";
import type { Deal } from "../data/types";
import { formatPrice } from "../lib/catalog";
import DealButton from "./DealButton";

function DealArt({ art }: { art: Deal["art"] }) {
  const id = `deal${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg viewBox="0 0 320 140" className="h-auto w-full" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={art.from} />
          <stop offset="1" stopColor={art.to} />
        </linearGradient>
      </defs>
      <rect width="320" height="140" fill={`url(#${id})`} />
      <g fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" opacity="0.95">
        {art.shape === "cloud" && (
          <path d="M120 98h86a24 24 0 0 0 0-48 34 34 0 0 0-64-6 26 26 0 0 0-22 54z" />
        )}
        {art.shape === "globe" && (
          <>
            <circle cx="160" cy="70" r="40" />
            <path d="M120 70h80M160 30c-16 18-16 62 0 80M160 30c16 18 16 62 0 80" />
          </>
        )}
        {art.shape === "grid" && (
          <>
            <rect x="112" y="34" width="40" height="32" rx="6" />
            <rect x="168" y="34" width="40" height="32" rx="6" />
            <rect x="112" y="78" width="96" height="30" rx="6" />
          </>
        )}
      </g>
      <circle cx="290" cy="20" r="48" fill="#fff" opacity="0.1" />
      <circle cx="20" cy="130" r="36" fill="#fff" opacity="0.08" />
    </svg>
  );
}

interface RelatedDealsProps {
  deals: Deal[];
  onOutbound: (name: string) => void;
}

export default function RelatedDeals({ deals, onOutbound }: RelatedDealsProps) {
  return (
    <section id="deals" aria-labelledby="deals-title" className="scroll-mt-20">
      <h2 id="deals-title" className="font-display text-3xl font-semibold tracking-tight">
        Related deals you might like
      </h2>
      <p className="mt-1 text-muted">Hand-picked offers that pair well with any builder.</p>
      <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {deals.map((deal) => {
          const off = Math.round((1 - deal.price / deal.was) * 100);
          return (
            <li
              key={deal.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition-shadow hover:shadow-lg hover:shadow-ink/5"
            >
              <DealArt art={deal.art} />
              <div className="flex flex-1 flex-col p-5">
                <div className="flex flex-wrap gap-2">
                  {deal.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-md bg-accent-soft px-2 py-0.5 text-xs font-semibold text-accent-strong"
                    >
                      {t}
                    </span>
                  ))}
                </div>
                <h3 className="mt-3 font-display text-xl font-semibold">{deal.name}</h3>
                <p className="mt-1 flex-1 text-[15px] leading-relaxed text-muted">{deal.description}</p>
                <p className="mt-4 flex flex-wrap items-baseline gap-x-2">
                  <span className="font-display text-2xl font-semibold text-ink">
                    {formatPrice(deal.price)}
                    <span className="font-sans text-sm font-medium text-muted">{deal.unit}</span>
                  </span>
                  <span className="text-sm text-muted line-through">
                    <span className="sr-only">was </span>
                    {formatPrice(deal.was)}
                  </span>
                  <span className="text-sm font-semibold text-bad">Save {off}%</span>
                </p>
                <DealButton
                  slug={deal.id}
                  name={deal.name}
                  onOutbound={onOutbound}
                  variant="secondary"
                  className="mt-4 w-full"
                />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
