export type CategoryId = "ecommerce" | "small-business" | "portfolio" | "blogging" | "beginners";

export interface Category {
  id: CategoryId;
  label: string;
}

export type BadgeTone = "top" | "value" | "editor";

export interface Badge {
  label: string;
  tone: BadgeTone;
}

export interface Product {
  id: string;
  /** Editorial rank used by the "Top relevant" sort (1 = best). */
  rank: number;
  name: string;
  tagline: string;
  summary: string;
  categories: CategoryId[];
  /** Overall score out of 10. */
  score: number;
  badge?: Badge;
  highlights: string[];
  pros: string[];
  cons: string[];
  bestFor: string;
  /** Monthly price in USD, billed annually. */
  priceFrom: number;
  freePlan: boolean;
  trialDays: number;
  /** Two-colour brand mark used to draw the fictional logo. */
  brand: { from: string; to: string; initials: string };
}

export interface Deal {
  id: string;
  name: string;
  description: string;
  tags: string[];
  price: number;
  was: number;
  unit: string;
  art: { from: string; to: string; shape: "cloud" | "globe" | "grid" };
}

export type SortKey = "relevance" | "rating" | "name";
