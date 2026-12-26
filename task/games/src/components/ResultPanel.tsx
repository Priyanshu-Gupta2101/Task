import { useEffect, useRef, type ReactNode } from "react";
import { Trophy } from "lucide-react";
import { cn } from "@/lib/utils";

/** End-of-round summary. Receives focus when shown so keyboard/screen-reader users land on it. */
export function ResultPanel({
  title,
  children,
  stats,
  actions,
  tone = "win",
  className,
}: {
  title: string;
  children?: ReactNode;
  stats?: { label: string; value: ReactNode }[];
  actions?: ReactNode;
  tone?: "win" | "neutral";
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.focus();
  }, []);
  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="status"
      className={cn("panel animate-pop-in p-6 text-center outline-none sm:p-8", tone === "win" ? "bg-sun-soft" : "bg-surface", className)}
    >
      <Trophy className="mx-auto mb-3 size-12 text-ink" aria-hidden="true" />
      <h2 className="text-2xl font-bold sm:text-3xl">{title}</h2>
      {children && <div className="mx-auto mt-2 max-w-md text-ink-soft">{children}</div>}
      {stats && (
        <dl className="mx-auto mt-5 grid max-w-lg grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl border-2 border-line bg-surface px-2 py-3">
              <dt className="text-xs font-bold uppercase tracking-wide text-ink-soft">{s.label}</dt>
              <dd className="font-display text-2xl font-bold tabular-nums">{s.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {actions && <div className="mt-6 flex flex-wrap justify-center gap-3">{actions}</div>}
    </div>
  );
}
