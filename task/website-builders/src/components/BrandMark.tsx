import { useId } from "react";
import type { Product } from "../data/types";

interface BrandMarkProps {
  brand: Product["brand"];
  size?: number;
}

/** Fictional product logo: a gradient tile with a geometric glyph and initial. */
export default function BrandMark({ brand, size = 64 }: BrandMarkProps) {
  const gradId = `brand${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="shrink-0">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={brand.from} />
          <stop offset="1" stopColor={brand.to} />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill={`url(#${gradId})`} />
      <circle cx="50" cy="14" r="22" fill="#fff" opacity="0.12" />
      <text
        x="32"
        y="42"
        textAnchor="middle"
        fontFamily="Fraunces Variable, Georgia, serif"
        fontWeight="700"
        fontSize="30"
        fill="#fff"
      >
        {brand.initials}
      </text>
    </svg>
  );
}
