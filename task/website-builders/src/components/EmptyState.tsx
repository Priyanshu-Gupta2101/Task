import { SearchIcon } from "./Icons";

interface EmptyStateProps {
  query: string;
  onReset: () => void;
}

export default function EmptyState({ query, onReset }: EmptyStateProps) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-14 text-center">
      <span className="mx-auto grid size-14 place-items-center rounded-full bg-accent-soft text-accent">
        <SearchIcon width={26} height={26} />
      </span>
      <h3 className="mt-4 font-display text-2xl font-semibold">No builders match</h3>
      <p className="mx-auto mt-2 max-w-md text-muted">
        {query ? (
          <>
            We couldn&rsquo;t find anything for &ldquo;<span className="text-ink">{query}</span>&rdquo;.
            Try a broader term like &ldquo;store&rdquo; or &ldquo;blog&rdquo;.
          </>
        ) : (
          "Nothing in this category yet."
        )}
      </p>
      <button
        type="button"
        onClick={onReset}
        className="mt-6 inline-flex h-11 items-center rounded-lg bg-ink px-5 text-[15px] font-semibold text-white hover:bg-ink-soft"
      >
        Clear search &amp; filters
      </button>
    </div>
  );
}
