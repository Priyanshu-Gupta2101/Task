import {
  BookOpen,
  Briefcase,
  Bus,
  Clapperboard,
  HandCoins,
  HeartPulse,
  House,
  Landmark,
  Laptop,
  Plane,
  Receipt,
  RefreshCcw,
  Repeat,
  ShoppingBag,
  ShoppingBasket,
  Sparkles,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import type { CategoryId } from "../lib/types";

const ICONS: Record<CategoryId, LucideIcon> = {
  housing: House,
  groceries: ShoppingBasket,
  dining: UtensilsCrossed,
  transport: Bus,
  utilities: Receipt,
  shopping: ShoppingBag,
  health: HeartPulse,
  entertainment: Clapperboard,
  subscriptions: Repeat,
  travel: Plane,
  education: BookOpen,
  "other-expense": Sparkles,
  salary: Briefcase,
  freelance: Laptop,
  investments: Landmark,
  refunds: RefreshCcw,
  "other-income": HandCoins,
};

export function CategoryIcon({ category, size = 18 }: { category: CategoryId; size?: number }) {
  const Icon = ICONS[category];
  return <Icon size={size} strokeWidth={1.75} aria-hidden />;
}

/** Icon in a soft chip. Income and expense chips differ in tint so type isn't color-alone (icon differs too). */
export function CategoryChip({ category, income }: { category: CategoryId; income: boolean }) {
  return (
    <span
      className={`grid size-10 shrink-0 place-items-center rounded-xl ${
        income ? "bg-accent-soft text-accent" : "bg-surface-2 text-ink-2"
      }`}
      aria-hidden
    >
      <CategoryIcon category={category} />
    </span>
  );
}
