export function LogoMark({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect x="4" y="4" width="56" height="56" rx="16" fill="#5b3df5" stroke="#1e1b3a" strokeWidth="4" />
      <circle cx="22" cy="22" r="7" fill="#ffcb47" />
      <circle cx="42" cy="22" r="7" fill="#ff7a66" />
      <circle cx="22" cy="42" r="7" fill="#34cfa6" />
      <circle cx="42" cy="42" r="7" fill="#49aef5" />
    </svg>
  );
}
