import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Compact HUD pill: icon + value, with an accessible label. */
export function Stat({ icon, label, value, className }: { icon: ReactNode; label: string; value: ReactNode; className?: string }) {
  return (
    <div className={cn("chip tabular-nums", className)}>
      <span aria-hidden="true" className="[&_svg]:size-4">{icon}</span>
      <span className="sr-only">{label}: </span>
      <span>{value}</span>
    </div>
  );
}
