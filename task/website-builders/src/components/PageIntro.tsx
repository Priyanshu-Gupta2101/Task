import { useState } from "react";
import { products } from "../data/products";
import BrandMark from "./BrandMark";
import { ArrowRightIcon, BadgeCheckIcon, ChevronDownIcon, InfoIcon } from "./Icons";

const PICKS = products.filter((p) => p.badge);

const STATS = [
  { value: "48", label: "builders tested" },
  { value: "320+", label: "hours of hands-on testing" },
  { value: "0", label: "paid placements in our scores" },
];

export default function PageIntro() {
  const [disclosureOpen, setDisclosureOpen] = useState(false);

  return (
    <section aria-labelledby="page-title" className="border-b border-line bg-white">
      <div className="container-page grid gap-10 pt-8 pb-10 sm:pt-12 sm:pb-14 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-center xl:gap-16">
        <div>
        <nav aria-label="Breadcrumb" className="mb-5 text-sm text-muted">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <a href="#top" className="hover:text-accent">
                Home
              </a>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <a href="#top" className="hover:text-accent">
                Software
              </a>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-ink-soft">
              Website builders
            </li>
          </ol>
        </nav>

        <p className="mb-3 text-sm font-semibold tracking-[0.14em] text-accent uppercase">
          2026 Buyer&rsquo;s guide
        </p>
        <h1
          id="page-title"
          className="max-w-3xl font-display text-4xl leading-[1.08] font-semibold tracking-tight text-balance text-ink sm:text-5xl lg:text-6xl"
        >
          The best website builders in the US
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-soft text-pretty">
          We built real sites on every major platform — stores, portfolios and blogs — then scored
          each one on ease of use, features, value and support. Here&rsquo;s what actually holds up.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="grid size-9 place-items-center rounded-full bg-gold-soft font-display font-semibold text-[#8a5a00]"
            >
              ML
            </span>
            <span>
              By <span className="font-medium text-ink">Maya Lindqvist</span>, Senior Editor
            </span>
          </div>
          <span className="flex items-center gap-1.5">
            <BadgeCheckIcon className="text-good" width={18} height={18} />
            Updated <time dateTime="2026-12-18">December 18, 2026</time>
          </span>
          <button
            type="button"
            aria-expanded={disclosureOpen}
            aria-controls="ad-disclosure"
            onClick={() => setDisclosureOpen((v) => !v)}
            className="flex items-center gap-1.5 rounded-md font-medium text-ink-soft underline decoration-line decoration-2 underline-offset-4 hover:text-accent hover:decoration-accent"
          >
            <InfoIcon width={18} height={18} />
            Advertising disclosure
            <ChevronDownIcon
              width={16}
              height={16}
              className={`transition-transform ${disclosureOpen ? "rotate-180" : ""}`}
            />
          </button>
        </div>

        <div
          id="ad-disclosure"
          hidden={!disclosureOpen}
          className="mt-4 max-w-2xl rounded-xl border border-line bg-paper p-4 text-sm leading-relaxed text-ink-soft"
        >
          Shortlisted is reader-supported. When you buy through links on this page we may earn an
          affiliate commission, at no extra cost to you. Partners never pay for placement and never
          see our reviews before they&rsquo;re published — scores come solely from our testing.
        </div>

        <dl className="mt-10 grid max-w-3xl grid-cols-3 gap-3 sm:gap-4">
          {STATS.map((s) => (
            <div key={s.label} className="flex flex-col border-l-2 border-accent pl-3 sm:pl-4">
              <dt className="text-xs leading-snug text-muted sm:text-sm">{s.label}</dt>
              <dd className="order-first font-display text-2xl font-semibold text-ink sm:text-3xl">{s.value}</dd>
            </div>
          ))}
        </dl>
        </div>

        <aside
          aria-labelledby="quick-picks"
          className="rounded-2xl border border-line bg-paper p-5 sm:p-6"
        >
          <h2 id="quick-picks" className="text-xs font-semibold tracking-[0.14em] text-muted uppercase">
            Our picks in 30 seconds
          </h2>
          <ul className="mt-4 divide-y divide-line">
            {PICKS.map((p) => (
              <li key={p.id}>
                <a
                  href={`#${p.id}`}
                  className="group flex items-center gap-3 rounded-lg py-3"
                >
                  <BrandMark brand={p.brand} size={40} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold text-accent">{p.badge?.label}</span>
                    <span className="block font-display text-lg leading-tight font-semibold text-ink group-hover:underline">
                      {p.name}
                    </span>
                  </span>
                  <span className="font-display text-xl font-semibold text-ink tabular-nums">
                    {p.score.toFixed(1)}
                    <span className="sr-only"> out of 10</span>
                  </span>
                  <ArrowRightIcon width={18} height={18} className="text-muted transition-transform group-hover:translate-x-0.5" />
                </a>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  );
}
