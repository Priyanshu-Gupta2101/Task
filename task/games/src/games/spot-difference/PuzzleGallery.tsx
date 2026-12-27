import { useState } from "react";
import { Link } from "react-router";
import { ArrowRight, HardDrive, Plus, Target, Timer, Trash2 } from "lucide-react";
import { GameShell } from "@/components/GameShell";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-variants";
import { asset, cn, formatTime } from "@/lib/utils";
import { BUNDLED_PUZZLES, deleteUserPuzzle, loadUserPuzzles } from "./storage";
import type { Puzzle } from "./types";

export default function PuzzleGallery() {
  const [userPuzzles, setUserPuzzles] = useState<Puzzle[]>(() => loadUserPuzzles());

  const remove = (p: Puzzle) => {
    if (!window.confirm(`Delete “${p.title}”? This can't be undone.`)) return;
    deleteUserPuzzle(p.id);
    setUserPuzzles(loadUserPuzzles());
  };

  return (
    <GameShell
      game="diff"
      wide
      intro="Pick a puzzle. Each pair of pictures hides a few edits; find them all before the timer hits zero."
      toolbar={
        <Link to="/diff/create" className={buttonVariants({ variant: "secondary" })}>
          <Plus aria-hidden="true" /> Create your own puzzle
        </Link>
      }
    >
      <section aria-labelledby="featured">
        <h2 id="featured" className="mb-3 text-xl font-bold">Featured puzzles</h2>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {BUNDLED_PUZZLES.map((p) => (
            <li key={p.id}>
              <PuzzleCard puzzle={p} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="yours" className="mt-10">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="yours" className="text-xl font-bold">Your puzzles</h2>
          <p className="inline-flex items-center gap-1.5 text-sm text-ink-soft">
            <HardDrive className="size-4" aria-hidden="true" /> Saved in this browser only (localStorage)
          </p>
        </div>
        {userPuzzles.length === 0 ? (
          <div className="rounded-3xl border-2 border-dashed border-line/40 p-8 text-center">
            <p className="text-ink-soft">You haven&apos;t made a puzzle yet. Upload two pictures and mark what changed.</p>
            <Link to="/diff/create" className={cn(buttonVariants(), "mt-4")}>
              <Plus aria-hidden="true" /> Create your own puzzle
            </Link>
          </div>
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {userPuzzles.map((p) => (
              <li key={p.id}>
                <PuzzleCard puzzle={p} onDelete={() => remove(p)} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </GameShell>
  );
}

function PuzzleCard({ puzzle, onDelete }: { puzzle: Puzzle; onDelete?: () => void }) {
  return (
    <article className="panel flex h-full flex-col overflow-hidden">
      <div className="grid grid-cols-2 gap-1 border-b-2 border-line bg-ink p-1">
        {[puzzle.image1, puzzle.image2].map((src, i) => (
          <img
            key={i}
            src={asset(src)}
            alt=""
            loading="lazy"
            className="aspect-[4/3] w-full rounded-lg object-cover"
          />
        ))}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-lg font-bold">{puzzle.title}</h3>
        <p className="mt-1 flex gap-3 text-sm text-ink-soft">
          <span className="inline-flex items-center gap-1"><Target className="size-3.5" aria-hidden="true" />{puzzle.differences.length} differences</span>
          <span className="inline-flex items-center gap-1"><Timer className="size-3.5" aria-hidden="true" />{formatTime(puzzle.timeLimit)}</span>
        </p>
        <div className="mt-4 flex items-center gap-2">
          <Link to={`/diff/play/${puzzle.id}`} className={cn(buttonVariants({ size: "sm" }), "flex-1")} aria-label={`Play ${puzzle.title}`}>
            Play <ArrowRight aria-hidden="true" />
          </Link>
          {onDelete && (
            <Button variant="danger" size="sm" onClick={onDelete} aria-label={`Delete ${puzzle.title}`}>
              <Trash2 aria-hidden="true" />
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
