import { SearchIcon, CloseIcon } from "./Icons";

interface SearchFieldProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  onSubmit?: () => void;
  className?: string;
}

export default function SearchField({ id, value, onChange, onSubmit, className = "" }: SearchFieldProps) {
  return (
    <form
      role="search"
      className={`relative ${className}`}
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit?.();
      }}
    >
      <label htmlFor={id} className="sr-only">
        Search website builders
      </label>
      <SearchIcon className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
      <input
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search builders, e.g. “store”"
        autoComplete="off"
        className="h-11 w-full rounded-full border border-line bg-paper pr-10 pl-10 text-[15px] text-ink placeholder:text-muted transition-colors focus:border-accent focus:bg-white focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-1 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          className="absolute top-1/2 right-2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-line hover:text-ink"
          aria-label="Clear search"
        >
          <CloseIcon width={16} height={16} />
        </button>
      )}
    </form>
  );
}
