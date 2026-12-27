import { useId } from "react";

const STAR =
  "M12 2.6l2.82 5.72 6.31.92-4.57 4.45 1.08 6.29L12 17.01l-5.64 2.97 1.08-6.29L2.87 9.24l6.31-.92z";

interface StarRatingProps {
  /** Score out of 10. */
  score: number;
  size?: "sm" | "md";
}

/** Five SVG stars filled proportionally to a 0–10 score. */
export default function StarRating({ score, size = "md" }: StarRatingProps) {
  const clipId = `stars${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const pct = Math.max(0, Math.min(1, score / 10));
  const width = size === "sm" ? 80 : 100;
  const stars = [0, 1, 2, 3, 4].map((i) => (
    <path key={i} d={STAR} transform={`translate(${i * 24} 0)`} />
  ));

  return (
    <svg
      role="img"
      aria-label={`Rated ${score.toFixed(1)} out of 10`}
      viewBox="0 0 120 24"
      width={width}
      height={width / 5}
      className="shrink-0"
    >
      <defs>
        <clipPath id={clipId}>
          <rect x="0" y="0" width={120 * pct} height="24" />
        </clipPath>
      </defs>
      <g fill="#e6e1d3">{stars}</g>
      <g fill="var(--color-gold)" clipPath={`url(#${clipId})`}>
        {stars}
      </g>
    </svg>
  );
}
