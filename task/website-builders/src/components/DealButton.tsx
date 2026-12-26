import type { ReactNode } from "react";
import { ExternalIcon } from "./Icons";

interface DealButtonProps {
  slug: string;
  name: string;
  onOutbound: (name: string) => void;
  variant?: "primary" | "secondary";
  children?: ReactNode;
  className?: string;
}

/**
 * Affiliate-style outbound link. In this demo it never leaves the page — it
 * announces where it *would* go via the toast instead.
 */
export default function DealButton({
  slug,
  name,
  onOutbound,
  variant = "primary",
  children = "View deal",
  className = "",
}: DealButtonProps) {
  const styles =
    variant === "primary"
      ? "bg-accent text-white hover:bg-accent-strong shadow-sm shadow-accent/30"
      : "border border-accent text-accent-strong hover:bg-accent-soft";
  return (
    <a
      href={`#go/${slug}`}
      rel="sponsored nofollow noopener"
      onClick={(e) => {
        e.preventDefault();
        onOutbound(name);
      }}
      className={`inline-flex h-11 items-center justify-center gap-2 rounded-lg px-5 text-[15px] font-semibold transition-colors ${styles} ${className}`}
    >
      {children}
      <ExternalIcon width={16} height={16} />
      <span className="sr-only"> on {name}&rsquo;s site (opens partner offer)</span>
    </a>
  );
}
