import { scoreLabel } from "../lib/catalog";
import StarRating from "./StarRating";

interface ScoreBadgeProps {
  score: number;
  highlight?: boolean;
}

export default function ScoreBadge({ score, highlight = false }: ScoreBadgeProps) {
  return (
    <div
      className={`flex flex-col items-center rounded-xl px-4 py-3 text-center ${
        highlight ? "bg-accent text-white" : "bg-accent-soft text-accent-strong"
      }`}
    >
      <span aria-hidden="true" className="font-display text-4xl leading-none font-semibold tabular-nums">
        {score.toFixed(1)}
      </span>
      <span className="mt-1 text-sm font-semibold">{scoreLabel(score)}</span>
      <span className="mt-2 rounded-full bg-white px-2 py-1">
        <StarRating score={score} size="sm" />
      </span>
    </div>
  );
}
