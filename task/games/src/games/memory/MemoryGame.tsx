import { useEffect, useRef, useState } from "react";
import { Footprints, RotateCcw, Timer } from "lucide-react";
import { GameShell } from "@/components/GameShell";
import { ResultPanel } from "@/components/ResultPanel";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { Stat } from "@/components/ui/stat";
import { celebrate } from "@/lib/celebrate";
import { useElapsed } from "@/lib/useElapsed";
import { cn, formatTime, shuffle } from "@/lib/utils";

const ANIMALS = [
  ["🐶", "dog"], ["🐱", "cat"], ["🐼", "panda"], ["🐨", "koala"], ["🦊", "fox"],
  ["🦁", "lion"], ["🐯", "tiger"], ["🐮", "cow"], ["🐸", "frog"], ["🐙", "octopus"],
] as const;

type Size = "6" | "8" | "10";
const SIZES = [
  { value: "6", label: "6 pairs" },
  { value: "8", label: "8 pairs" },
  { value: "10", label: "10 pairs" },
] as const;
const COLUMNS: Record<Size, string> = { "6": "grid-cols-3 sm:grid-cols-4", "8": "grid-cols-4", "10": "grid-cols-4 sm:grid-cols-5" };

type Card = { id: number; emoji: string; name: string };

const createBoard = (pairs: number): Card[] =>
  shuffle(ANIMALS.slice(0, pairs).flatMap(([emoji, name], i) => [
    { id: i * 2, emoji, name },
    { id: i * 2 + 1, emoji, name },
  ]));

const BEST_KEY = "pocket-playroom:memory-best";
const readBest = (): Record<string, number> => {
  try {
    return JSON.parse(localStorage.getItem(BEST_KEY) ?? "{}");
  } catch {
    return {};
  }
};

export default function MemoryGame() {
  const [size, setSize] = useState<Size>("8");
  const [round, setRound] = useState(0);
  const [cards, setCards] = useState(() => createBoard(8));
  const [open, setOpen] = useState<number[]>([]); // indexes of face-up, unmatched cards (max 2)
  const [matched, setMatched] = useState<Set<string>>(() => new Set());
  const [moves, setMoves] = useState(0);
  const [started, setStarted] = useState(false);
  const [best, setBest] = useState(readBest);
  const [announce, setAnnounce] = useState("");
  const hideTimer = useRef<number | undefined>(undefined);

  const pairs = Number(size);
  const won = matched.size === pairs;
  const seconds = useElapsed(started && !won, round);

  useEffect(() => () => window.clearTimeout(hideTimer.current), []);

  const finish = (moveCount: number) => {
    void celebrate();
    if (best[size] && best[size] <= moveCount) return;
    const next = { ...best, [size]: moveCount };
    setBest(next);
    localStorage.setItem(BEST_KEY, JSON.stringify(next));
  };

  const newGame = (nextSize: Size = size) => {
    window.clearTimeout(hideTimer.current);
    setSize(nextSize);
    setCards(createBoard(Number(nextSize)));
    setOpen([]);
    setMatched(new Set());
    setMoves(0);
    setStarted(false);
    setRound((r) => r + 1);
  };

  const flip = (index: number) => {
    const card = cards[index];
    if (won || matched.has(card.name) || open.includes(index)) return;
    setStarted(true);

    // A third tap while a mismatched pair is showing flips them back immediately.
    if (open.length === 2) {
      window.clearTimeout(hideTimer.current);
      setOpen([index]);
      setAnnounce(`${card.name}`);
      return;
    }
    if (open.length === 0) {
      setOpen([index]);
      setAnnounce(`${card.name}`);
      return;
    }

    const first = cards[open[0]];
    const moveCount = moves + 1;
    setMoves(moveCount);
    if (first.name === card.name) {
      setMatched((prev) => new Set(prev).add(card.name));
      if (matched.size + 1 === pairs) finish(moveCount);
      setOpen([]);
      setAnnounce(`Match! ${card.name} pair found.`);
    } else {
      setOpen([open[0], index]);
      setAnnounce(`${card.name}. No match.`);
      hideTimer.current = window.setTimeout(() => setOpen([]), 900);
    }
  };

  return (
    <GameShell
      game="memory"
      toolbar={
        <>
          <Stat icon={<Timer />} label="Time" value={formatTime(seconds)} />
          <Stat icon={<Footprints />} label="Moves" value={moves} />
          <Button variant="secondary" size="icon" onClick={() => newGame()} aria-label="Shuffle and restart">
            <RotateCcw aria-hidden="true" />
          </Button>
        </>
      }
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Segmented label="Board size" value={size} options={SIZES} onChange={(v) => newGame(v)} />
        <p className="text-sm text-ink-soft">
          {best[size] ? <>Best: <strong className="text-ink">{best[size]} moves</strong></> : "Flip two cards to find a pair."}
        </p>
      </div>

      {won ? (
        <ResultPanel
          title="All pairs found!"
          stats={[
            { label: "Moves", value: moves },
            { label: "Time", value: formatTime(seconds) },
            { label: "Pairs", value: pairs },
            { label: "Best", value: best[size] ?? moves },
          ]}
          actions={
            <Button onClick={() => newGame()}>
              <RotateCcw aria-hidden="true" /> Play again
            </Button>
          }
        >
          {moves === pairs ? "A perfect game!" : `You needed ${moves - pairs} extra ${moves - pairs === 1 ? "move" : "moves"}.`}
        </ResultPanel>
      ) : (
        <ul className={cn("mx-auto grid max-w-2xl gap-2 sm:gap-3", COLUMNS[size])} aria-label="Cards">
          {cards.map((card, i) => {
            const isMatched = matched.has(card.name);
            const faceUp = isMatched || open.includes(i);
            return (
              <li key={`${round}-${card.id}`}>
                <button
                  type="button"
                  onClick={() => flip(i)}
                  aria-label={faceUp ? `${card.name}${isMatched ? ", matched" : ""}` : `Card ${i + 1}, face down`}
                  aria-pressed={faceUp}
                  disabled={isMatched}
                  className="group block aspect-square w-full rounded-2xl [perspective:800px]"
                >
                  <span
                    className={cn(
                      "relative block size-full transition-transform duration-300 [transform-style:preserve-3d]",
                      faceUp && "[transform:rotateY(180deg)]",
                    )}
                  >
                    <span className="absolute inset-0 grid place-items-center rounded-2xl border-2 border-line bg-grape shadow-pop-sm [backface-visibility:hidden] group-hover:bg-grape-dark">
                      <span className="grid size-1/3 grid-cols-2 gap-1 opacity-80" aria-hidden="true">
                        <span className="rounded-full bg-sun" />
                        <span className="rounded-full bg-coral" />
                        <span className="rounded-full bg-mint" />
                        <span className="rounded-full bg-sky" />
                      </span>
                    </span>
                    <span
                      className={cn(
                        "absolute inset-0 grid place-items-center rounded-2xl border-2 border-line text-4xl shadow-pop-sm [backface-visibility:hidden] [transform:rotateY(180deg)] sm:text-5xl",
                        isMatched ? "bg-mint-soft" : "bg-surface",
                      )}
                      aria-hidden="true"
                    >
                      {card.emoji}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <p className="sr-only" aria-live="polite">{announce}</p>
    </GameShell>
  );
}
