import { site } from "@/config/site";
import { cn } from "@/lib/utils";

/** Brand mark from src/config/site.ts — an image from /public, or a monogram fallback. */
export function Logo({ className, showName = true }: { className?: string; showName?: boolean }) {
  return (
    <span className={cn("flex min-w-0 items-center gap-2.5", className)}>
      {site.logo ? (
        <img
          src={`${import.meta.env.BASE_URL}${site.logo}`}
          alt=""
          className="size-8 shrink-0 rounded-lg"
        />
      ) : (
        <span
          aria-hidden
          className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand text-sm font-bold text-brand-foreground shadow-sm"
        >
          {site.shortName.charAt(0)}
        </span>
      )}
      {showName && (
        <span className="truncate text-[15px] font-semibold tracking-tight">{site.name}</span>
      )}
      {!showName && <span className="sr-only">{site.name}</span>}
    </span>
  );
}
