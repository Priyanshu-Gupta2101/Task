import { trianglePoints } from "@/lib/boundaryChecks";
import type { DifferenceArea } from "./types";

export type OverlayItem = { area: DifferenceArea; tone: "found" | "missed" | "hint" | "draft"; index?: number };

const TONES = {
  found: { stroke: "#34cfa6", fill: "rgba(52,207,166,0.18)" },
  missed: { stroke: "#ff7a66", fill: "rgba(255,122,102,0.16)" },
  hint: { stroke: "#ffcb47", fill: "rgba(255,203,71,0.22)" },
  draft: { stroke: "#5b3df5", fill: "rgba(91,61,245,0.18)" },
} as const;

/**
 * Draws difference shapes over an image. The SVG uses the puzzle's reference
 * coordinate space as its viewBox, so it scales with the image at any size.
 */
export function ShapeOverlay({ width, height, items }: { width: number; height: number; items: OverlayItem[] }) {
  const labels: { id: string; x: number; y: number; index: number; tone: OverlayItem["tone"] }[] = [];
  const shapes = items.map(({ area, tone, index }) => {
    const t = TONES[tone];
    const c = area.coordinates;
    const common = {
      fill: t.fill,
      stroke: t.stroke,
      strokeWidth: 3,
      vectorEffect: "non-scaling-stroke" as const,
      className: tone === "hint" ? "motion-safe:animate-pulse" : undefined,
    };
    let shape;
    let at: { x: number; y: number };
    if (area.shape === "circle") {
      shape = <circle cx={c.x} cy={c.y} r={c.radius} {...common} />;
      at = { x: c.x + (c.radius ?? 0) * 0.75, y: c.y - (c.radius ?? 0) * 0.75 };
    } else if (area.shape === "triangle") {
      const pts = trianglePoints(c);
      shape = <polygon points={pts.map((p) => `${p.x},${p.y}`).join(" ")} {...common} />;
      at = { x: pts[1].x - (c.width ?? 0) * 0.15, y: pts[2].y + (c.height ?? 0) * 0.3 };
    } else {
      shape = <rect x={c.x} y={c.y} width={c.width} height={c.height} {...common} />;
      at = { x: c.x + (c.width ?? 0), y: c.y };
    }
    if (index !== undefined) labels.push({ id: area.id, x: at.x, y: at.y, index, tone });
    return (
      <g key={area.id} style={{ filter: "drop-shadow(0 0 1.5px rgba(30,27,58,0.95))" }}>
        {shape}
      </g>
    );
  });

  return (
    <>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 size-full"
        aria-hidden="true"
      >
        {shapes}
      </svg>
      {labels.map((l) => (
        <span
          key={l.id}
          aria-hidden="true"
          className="pointer-events-none absolute grid size-5 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-line font-display text-[11px] font-bold leading-none text-ink sm:size-6 sm:text-xs"
          style={{
            left: `${Math.min(96, Math.max(4, (l.x / width) * 100))}%`,
            top: `${Math.min(96, Math.max(4, (l.y / height) * 100))}%`,
            background: TONES[l.tone].stroke,
          }}
        >
          {l.index}
        </span>
      ))}
    </>
  );
}
