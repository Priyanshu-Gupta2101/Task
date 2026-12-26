export default function Logo() {
  return (
    <a href="#top" className="flex items-center gap-2 rounded-md" aria-label="Shortlisted home">
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="var(--color-accent)" />
        <path
          d="M9 16.5l4.5 4.5L23 11.5"
          fill="none"
          stroke="#fff"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="font-display text-xl font-semibold tracking-tight text-ink">
        Shortlisted
      </span>
    </a>
  );
}
