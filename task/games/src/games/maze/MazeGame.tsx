import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Flag, Footprints, Lightbulb, RotateCcw, Timer } from "lucide-react";
import { GameShell } from "@/components/GameShell";
import { ResultPanel } from "@/components/ResultPanel";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { Stat } from "@/components/ui/stat";
import { celebrate } from "@/lib/celebrate";
import { useElapsed } from "@/lib/useElapsed";
import { cn, formatTime } from "@/lib/utils";
import { generateMaze, solve, type Maze, type Position } from "./mazeLogic";

type Size = "8" | "12" | "18";
const SIZES = [
  { value: "8", label: "Small" },
  { value: "12", label: "Medium" },
  { value: "18", label: "Large" },
] as const;

type Dir = "up" | "right" | "down" | "left";
// [wall index in the cell tuple, row delta, col delta]
const DIRS: Record<Dir, [number, number, number]> = {
  up: [0, -1, 0],
  right: [1, 0, 1],
  down: [2, 1, 0],
  left: [3, 0, -1],
};
const KEYS: Record<string, Dir> = {
  ArrowUp: "up", KeyW: "up",
  ArrowRight: "right", KeyD: "right",
  ArrowDown: "down", KeyS: "down",
  ArrowLeft: "left", KeyA: "left",
};

export default function MazeGame() {
  const [size, setSize] = useState<Size>("12");
  const [maze, setMaze] = useState<Maze>(() => generateMaze(12, 12));
  const [round, setRound] = useState(0);
  const [pos, setPos] = useState<Position>({ x: 0, y: 0 });
  const [moves, setMoves] = useState(0);
  const [bumps, setBumps] = useState(0);
  const [showPath, setShowPath] = useState(false);
  const [usedHint, setUsedHint] = useState(false);
  const swipe = useRef<{ x: number; y: number } | null>(null);

  const n = maze.length;
  const won = pos.x === n - 1 && pos.y === n - 1;
  const seconds = useElapsed(moves > 0 && !won, round);

  const path = useMemo(() => {
    if (!showPath) return new Set<string>();
    return new Set(solve(maze, pos.x, pos.y).map((p) => `${p.x}-${p.y}`));
  }, [showPath, maze, pos.x, pos.y]);

  useEffect(() => {
    if (won) void celebrate();
  }, [won]);

  const newMaze = (s: Size = size) => {
    setSize(s);
    setMaze(generateMaze(Number(s), Number(s)));
    setPos({ x: 0, y: 0 });
    setMoves(0);
    setBumps(0);
    setShowPath(false);
    setUsedHint(false);
    setRound((r) => r + 1);
  };

  const move = useCallback(
    (dir: Dir) => {
      if (won) return;
      const [wall, dr, dc] = DIRS[dir];
      if (maze[pos.x][pos.y][wall] !== 1) {
        setBumps((b) => b + 1);
        return;
      }
      setPos({ x: pos.x + dr, y: pos.y + dc });
      setMoves((m) => m + 1);
    },
    [maze, pos, won],
  );

  // Arrow keys / WASD anywhere on the page (no need to focus the maze first).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      const dir = KEYS[e.code];
      if (!dir || e.altKey || e.ctrlKey || e.metaKey) return;
      e.preventDefault(); // stop arrow keys scrolling the page
      move(dir);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [move]);

  // Swipe on the maze: each swipe moves one cell.
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    swipe.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
    move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up");
  };

  return (
    <GameShell
      game="maze"
      toolbar={
        <>
          <Stat icon={<Timer />} label="Time" value={formatTime(seconds)} />
          <Stat icon={<Footprints />} label="Moves" value={moves} />
          <Button variant="secondary" size="icon" onClick={() => newMaze()} aria-label="New maze">
            <RotateCcw aria-hidden="true" />
          </Button>
        </>
      }
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Segmented label="Maze size" value={size} options={SIZES} onChange={(s) => newMaze(s)} />
        <Button
          variant={showPath ? "sun" : "secondary"}
          size="sm"
          aria-pressed={showPath}
          onClick={() => {
            setShowPath((v) => !v);
            setUsedHint(true);
          }}
        >
          <Lightbulb aria-hidden="true" /> {showPath ? "Hide path" : "Show path"}
        </Button>
      </div>

      {won ? (
        <ResultPanel
          title="You escaped!"
          stats={[
            { label: "Moves", value: moves },
            { label: "Time", value: formatTime(seconds) },
            { label: "Wall bumps", value: bumps },
            { label: "Hints", value: usedHint ? "Used" : "None" },
          ]}
          actions={
            <>
              <Button onClick={() => newMaze()}>
                <RotateCcw aria-hidden="true" /> New maze
              </Button>
              {size !== "18" && (
                <Button variant="secondary" onClick={() => newMaze(size === "8" ? "12" : "18")}>
                  Try a bigger one
                </Button>
              )}
            </>
          }
        />
      ) : (
        <div className="grid items-start gap-5 md:grid-cols-[1fr_auto]">
          <div className="panel p-3 sm:p-4">
            <div
              role="application"
              aria-label={`Maze, ${n} by ${n}. You are at row ${pos.x + 1}, column ${pos.y + 1}. Use arrow keys or swipe to move. The goal is the bottom-right corner.`}
              tabIndex={0}
              onPointerDown={onPointerDown}
              onPointerUp={onPointerUp}
              onPointerCancel={() => (swipe.current = null)}
              className="mx-auto grid aspect-square w-full max-w-[min(560px,70dvh)] touch-none select-none border-b-[3px] border-r-[3px] border-ink bg-paper"
              style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
            >
              {maze.map((row, i) =>
                row.map((cell, j) => {
                  const here = i === pos.x && j === pos.y;
                  const goal = i === n - 1 && j === n - 1;
                  return (
                    <div
                      key={`${i}-${j}`}
                      className={cn(
                        "relative grid place-items-center border-ink",
                        cell[0] === 0 && "border-t-[3px]",
                        cell[3] === 0 && "border-l-[3px]",
                        path.has(`${i}-${j}`) && !here && "bg-sun-soft",
                        goal && "bg-mint-soft",
                      )}
                    >
                      {goal && !here && <Flag className="size-[70%] text-success" aria-hidden="true" />}
                      {path.has(`${i}-${j}`) && !here && !goal && <span className="size-[28%] rounded-full bg-sun" aria-hidden="true" />}
                      {here && (
                        <span className="size-[72%] rounded-full border-2 border-ink bg-coral shadow-pop-sm transition-transform" aria-hidden="true" />
                      )}
                    </div>
                  );
                }),
              )}
            </div>
            <p className="mt-3 text-center text-sm text-ink-soft">
              Reach the <Flag className="inline size-4 text-success" aria-label="flag" /> in the bottom-right. Arrow keys / WASD, swipe, or the pad.
            </p>
          </div>

          <div className="panel mx-auto grid w-fit grid-cols-3 gap-2 p-3" aria-label="Direction pad">
            <span />
            <Button variant="secondary" size="icon" className="size-14" onClick={() => move("up")} aria-label="Move up">
              <ArrowUp aria-hidden="true" />
            </Button>
            <span />
            <Button variant="secondary" size="icon" className="size-14" onClick={() => move("left")} aria-label="Move left">
              <ArrowLeft aria-hidden="true" />
            </Button>
            <span className="grid size-14 place-items-center rounded-2xl bg-paper-deep font-display text-xs font-bold text-ink-soft" aria-hidden="true">
              {pos.x + 1},{pos.y + 1}
            </span>
            <Button variant="secondary" size="icon" className="size-14" onClick={() => move("right")} aria-label="Move right">
              <ArrowRight aria-hidden="true" />
            </Button>
            <span />
            <Button variant="secondary" size="icon" className="size-14" onClick={() => move("down")} aria-label="Move down">
              <ArrowDown aria-hidden="true" />
            </Button>
            <span />
          </div>
        </div>
      )}
    </GameShell>
  );
}
