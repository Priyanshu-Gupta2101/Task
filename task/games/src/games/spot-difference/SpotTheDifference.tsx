import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Link, useParams } from "react-router";
import { Eye, Lightbulb, RotateCcw, Target, Timer, Trophy, XCircle } from "lucide-react";
import { GameShell } from "@/components/GameShell";
import { ResultPanel } from "@/components/ResultPanel";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-variants";
import { Stat } from "@/components/ui/stat";
import { checkWithinBounds, shapeCenter } from "@/lib/boundaryChecks";
import { celebrate } from "@/lib/celebrate";
import { asset, cn, formatTime } from "@/lib/utils";
import { ShapeOverlay, type OverlayItem } from "./ShapeOverlay";
import { findPuzzle } from "./storage";
import type { Puzzle } from "./types";

/** Extra forgiveness around each target, in on-screen CSS pixels. */
const TAP_TOLERANCE_PX = 10;
const HINT_COST = 50;

type Miss = { id: number; x: number; y: number; side: 0 | 1 };

export default function SpotTheDifferenceRoute() {
  const { puzzleId = "" } = useParams();
  const match = findPuzzle(puzzleId);

  if (!match) {
    return (
      <GameShell game="diff" title="Puzzle not found">
        <div className="panel p-8 text-center">
          <p className="text-lg">
            We couldn&apos;t find that puzzle. Saved puzzles only live in the browser that created them.
          </p>
          <Link to="/diff" className={cn(buttonVariants(), "mt-5")}>
            Browse puzzles
          </Link>
        </div>
      </GameShell>
    );
  }
  // `key` remounts the board (fresh state) when switching puzzles.
  return <SpotTheDifference key={match.puzzle.id} puzzle={match.puzzle} />;
}

function SpotTheDifference({ puzzle }: { puzzle: Puzzle }) {
  const total = puzzle.differences.length;
  const [round, setRound] = useState(0);
  const [found, setFound] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [misses, setMisses] = useState<Miss[]>([]);
  const [missCount, setMissCount] = useState(0);
  const [hintId, setHintId] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(puzzle.timeLimit);
  const [announce, setAnnounce] = useState("");
  const missSeq = useRef(0);

  const won = found.length === total;
  const lost = !won && timeLeft <= 0;
  const playing = !won && !lost;

  // Countdown. Win/lose are derived from state, so there is no stale-closure check.
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000);
    return () => window.clearInterval(id);
  }, [playing, round]);

  useEffect(() => {
    if (won) void celebrate();
  }, [won]);

  const restart = () => {
    setRound((r) => r + 1);
    setFound([]);
    setScore(0);
    setMisses([]);
    setMissCount(0);
    setHintId(null);
    setTimeLeft(puzzle.timeLimit);
    setAnnounce("New round started.");
  };

  const handlePointer = (e: PointerEvent<HTMLDivElement>, side: 0 | 1) => {
    if (!playing) return;
    const rect = e.currentTarget.getBoundingClientRect();
    // Map the on-screen point to the puzzle's reference pixel space, whatever size the image is shown at.
    const scale = puzzle.width / rect.width;
    const x = (e.clientX - rect.left) * scale;
    const y = (e.clientY - rect.top) * (puzzle.height / rect.height);
    const tolerance = TAP_TOLERANCE_PX * scale;

    const hit = puzzle.differences.find((d) => !found.includes(d.id) && checkWithinBounds(x, y, d, tolerance));
    if (hit) {
      const next = [...found, hit.id];
      setFound(next);
      setScore((s) => s + puzzle.pointsPerFind);
      if (hintId === hit.id) setHintId(null);
      setAnnounce(
        next.length === total
          ? `All ${total} differences found!`
          : `Found one${hit.label ? `: ${hit.label}` : ""}. ${total - next.length} to go.`,
      );
      return;
    }
    // Ignore taps on an already-found spot; otherwise it's a miss.
    if (puzzle.differences.some((d) => checkWithinBounds(x, y, d, tolerance))) return;
    const miss: Miss = { id: ++missSeq.current, x: (x / puzzle.width) * 100, y: (y / puzzle.height) * 100, side };
    setMisses((m) => [...m.slice(-4), miss]);
    setMissCount((n) => n + 1);
    setScore((s) => Math.max(0, s - puzzle.penaltyPerMiss));
    setAnnounce(`Miss. Minus ${puzzle.penaltyPerMiss} points.`);
    window.setTimeout(() => setMisses((m) => m.filter((mm) => mm.id !== miss.id)), 700);
  };

  const giveHint = () => {
    const next = puzzle.differences.find((d) => !found.includes(d.id));
    if (!next) return;
    setHintId(next.id);
    setScore((s) => Math.max(0, s - HINT_COST));
    const c = shapeCenter(next);
    const h = c.x < puzzle.width / 3 ? "left" : c.x > (puzzle.width * 2) / 3 ? "right" : "middle";
    const v = c.y < puzzle.height / 3 ? "top" : c.y > (puzzle.height * 2) / 3 ? "bottom" : "centre";
    setAnnounce(`Hint: look near the ${v} ${h}${next.label ? `. ${next.label}` : ""}.`);
  };

  const overlay: OverlayItem[] = puzzle.differences.flatMap((area, i): OverlayItem[] => {
    if (found.includes(area.id)) return [{ area, tone: "found" as const, index: found.indexOf(area.id) + 1 }];
    if (lost) return [{ area, tone: "missed" as const, index: i + 1 }];
    if (hintId === area.id) return [{ area, tone: "hint" as const }];
    return [];
  });

  // Keep tall pictures inside the viewport on desktop.
  const maxWidth = `min(100%, calc(72dvh * ${puzzle.width / puzzle.height}))`;

  return (
    <GameShell
      game="diff"
      title={puzzle.title}
      wide
      toolbar={
        <>
          <Stat icon={<Timer />} label="Time left" value={formatTime(timeLeft)} className={cn(timeLeft <= 10 && playing && "bg-coral-soft")} />
          <Stat icon={<Target />} label="Found" value={`${found.length}/${total}`} />
          <Stat icon={<Trophy />} label="Score" value={score} />
        </>
      }
    >
      <p className="mb-4 text-ink-soft">
        Tap or click a spot on <strong className="text-ink">either picture</strong> where the two differ. Misses cost{" "}
        {puzzle.penaltyPerMiss} points, hints cost {HINT_COST}.
      </p>

      <div className="panel overflow-hidden p-2 sm:p-4">
        <div className="grid grid-cols-2 gap-2 sm:gap-4">
          {[puzzle.image1, puzzle.image2].map((src, side) => (
            <figure key={side} className="m-0 min-w-0">
              <div
                role="img"
                aria-label={side === 0 ? "Original picture" : "Changed picture"}
                onPointerDown={(e) => handlePointer(e, side as 0 | 1)}
                className={cn(
                  "relative mx-auto touch-manipulation select-none overflow-hidden rounded-xl border-2 border-line bg-paper-deep",
                  playing ? "cursor-crosshair" : "cursor-default",
                )}
                style={{ aspectRatio: `${puzzle.width} / ${puzzle.height}`, maxWidth }}
              >
                <img
                  src={asset(src)}
                  alt=""
                  width={puzzle.width}
                  height={puzzle.height}
                  draggable={false}
                  className="pointer-events-none block size-full object-cover"
                  decoding="async"
                />
                <ShapeOverlay width={puzzle.width} height={puzzle.height} items={overlay} />
                {misses
                  .filter((m) => m.side === side)
                  .map((m) => (
                    <span
                      key={m.id}
                      aria-hidden="true"
                      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-danger"
                      style={{ left: `${m.x}%`, top: `${m.y}%` }}
                    >
                      <XCircle className="size-7 animate-shake rounded-full bg-white/85" strokeWidth={2.5} />
                    </span>
                  ))}
              </div>
              <figcaption className="mt-1.5 text-center text-xs font-bold uppercase tracking-wide text-ink-soft sm:text-sm">
                {side === 0 ? "Original" : "Spot the changes"}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {announce}
      </p>

      {playing && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <Button variant="sun" onClick={giveHint} disabled={hintId !== null && !found.includes(hintId)}>
              <Lightbulb aria-hidden="true" /> Hint (−{HINT_COST})
            </Button>
            <Button variant="secondary" onClick={restart}>
              <RotateCcw aria-hidden="true" /> Restart
            </Button>
          </div>
          <p className="text-sm text-ink-soft" aria-hidden="true">
            {missCount} {missCount === 1 ? "miss" : "misses"}
          </p>
        </div>
      )}

      {!playing && (
        <ResultPanel
          className="mt-6"
          tone={won ? "win" : "neutral"}
          title={won ? "Eagle eyes! All found." : "Time's up!"}
          stats={[
            { label: "Score", value: score },
            { label: "Found", value: `${found.length}/${total}` },
            { label: "Misses", value: missCount },
            { label: "Time left", value: formatTime(timeLeft) },
          ]}
          actions={
            <>
              <Button onClick={restart}>
                <RotateCcw aria-hidden="true" /> Play again
              </Button>
              <Link to="/diff" className={buttonVariants({ variant: "secondary" })}>
                <Eye aria-hidden="true" /> More puzzles
              </Link>
            </>
          }
        >
          {won ? "Every difference spotted." : "The ones you missed are outlined in coral on the pictures above."}
        </ResultPanel>
      )}
    </GameShell>
  );
}
