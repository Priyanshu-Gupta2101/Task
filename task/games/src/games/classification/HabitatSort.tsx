import { useEffect, useState, type DragEvent } from "react";
import { Hand, RotateCcw, Target, XCircle } from "lucide-react";
import { GameShell } from "@/components/GameShell";
import { ResultPanel } from "@/components/ResultPanel";
import { Button } from "@/components/ui/button";
import { Stat } from "@/components/ui/stat";
import { celebrate } from "@/lib/celebrate";
import { cn, shuffle } from "@/lib/utils";

type Habitat = "Land" | "Air" | "Water";
type Animal = { id: number; name: string; habitat: Habitat; emoji: string };

const ANIMALS: Animal[] = [
  { id: 1, name: "Lion", habitat: "Land", emoji: "🦁" },
  { id: 2, name: "Eagle", habitat: "Air", emoji: "🦅" },
  { id: 3, name: "Dolphin", habitat: "Water", emoji: "🐬" },
  { id: 4, name: "Elephant", habitat: "Land", emoji: "🐘" },
  { id: 5, name: "Shark", habitat: "Water", emoji: "🦈" },
  { id: 6, name: "Parrot", habitat: "Air", emoji: "🦜" },
  { id: 7, name: "Tiger", habitat: "Land", emoji: "🐯" },
  { id: 8, name: "Octopus", habitat: "Water", emoji: "🐙" },
  { id: 9, name: "Owl", habitat: "Air", emoji: "🦉" },
  { id: 10, name: "Giraffe", habitat: "Land", emoji: "🦒" },
  { id: 11, name: "Bat", habitat: "Air", emoji: "🦇" },
  { id: 12, name: "Whale", habitat: "Water", emoji: "🐋" },
];

const HABITATS: { id: Habitat; name: string; emoji: string; tone: string }[] = [
  { id: "Land", name: "Land", emoji: "🌳", tone: "bg-mint-soft" },
  { id: "Air", name: "Sky", emoji: "☁️", tone: "bg-sky-soft" },
  { id: "Water", name: "Water", emoji: "🌊", tone: "bg-grape-soft" },
];

type Feedback = { ok: boolean; text: string; habitat: Habitat };

export default function HabitatSort() {
  const [pool, setPool] = useState(() => shuffle(ANIMALS));
  const [placed, setPlaced] = useState<Record<Habitat, Animal[]>>({ Land: [], Air: [], Water: [] });
  const [selected, setSelected] = useState<number | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [missedIds, setMissedIds] = useState<Set<number>>(() => new Set());
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [dragOver, setDragOver] = useState<Habitat | null>(null);

  const done = pool.length === 0;
  const firstTry = ANIMALS.length - missedIds.size;

  useEffect(() => {
    if (done && missedIds.size === 0) void celebrate();
  }, [done, missedIds]);

  const place = (animalId: number, habitat: Habitat) => {
    const animal = pool.find((a) => a.id === animalId);
    if (!animal) return;
    if (animal.habitat === habitat) {
      setPool((p) => p.filter((a) => a.id !== animalId));
      setPlaced((p) => ({ ...p, [habitat]: [...p[habitat], animal] }));
      setSelected(null);
      setFeedback({ ok: true, text: `Yes! ${animal.name} lives ${habitatPhrase(habitat)}.`, habitat });
    } else {
      // Wrong answers stay in the pool so you can try again.
      setMistakes((m) => m + 1);
      setMissedIds((s) => new Set(s).add(animalId));
      setFeedback({ ok: false, text: `Not quite. Does ${animal.name.toLowerCase()} really live ${habitatPhrase(habitat)}?`, habitat });
    }
  };

  const onDrop = (e: DragEvent<HTMLElement>, habitat: Habitat) => {
    e.preventDefault();
    setDragOver(null);
    const id = Number(e.dataTransfer.getData("text/plain"));
    if (id) place(id, habitat);
  };

  const reset = () => {
    setPool(shuffle(ANIMALS));
    setPlaced({ Land: [], Air: [], Water: [] });
    setSelected(null);
    setMistakes(0);
    setMissedIds(new Set());
    setFeedback(null);
  };

  const selectedAnimal = pool.find((a) => a.id === selected);

  return (
    <GameShell
      game="classification"
      toolbar={
        <>
          <Stat icon={<Target />} label="Sorted" value={`${ANIMALS.length - pool.length}/${ANIMALS.length}`} />
          <Stat icon={<XCircle />} label="Mistakes" value={mistakes} />
          <Button variant="secondary" size="icon" onClick={reset} aria-label="Restart">
            <RotateCcw aria-hidden="true" />
          </Button>
        </>
      }
    >
      {done ? (
        <ResultPanel
          title={missedIds.size === 0 ? "Perfect sort!" : "All animals home!"}
          stats={[
            { label: "First try", value: `${firstTry}/${ANIMALS.length}` },
            { label: "Mistakes", value: mistakes },
            { label: "Score", value: `${Math.round((firstTry / ANIMALS.length) * 100)}%` },
            { label: "Animals", value: ANIMALS.length },
          ]}
          actions={
            <Button onClick={reset}>
              <RotateCcw aria-hidden="true" /> Play again
            </Button>
          }
        />
      ) : (
        <>
          <section aria-labelledby="pool-title" className="panel p-4 sm:p-5">
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="pool-title" className="text-lg font-bold">Animals to sort</h2>
              <p className="inline-flex items-center gap-1.5 text-sm text-ink-soft">
                <Hand className="size-4" aria-hidden="true" /> Drag onto a habitat, or tap an animal then tap a habitat.
              </p>
            </div>
            <ul className="flex flex-wrap gap-2">
              {pool.map((a) => (
                <li key={a.id}>
                  <button
                    type="button"
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData("text/plain", String(a.id));
                      e.dataTransfer.effectAllowed = "move";
                      setSelected(a.id);
                    }}
                    onClick={() => setSelected((s) => (s === a.id ? null : a.id))}
                    aria-pressed={selected === a.id}
                    className={cn(
                      "inline-flex cursor-grab items-center gap-2 rounded-2xl border-2 border-line px-3 py-2 font-bold transition-[transform,box-shadow] active:cursor-grabbing",
                      selected === a.id ? "-translate-y-1 bg-sun shadow-pop" : "bg-surface shadow-pop-sm hover:-translate-y-0.5",
                    )}
                  >
                    <span className="text-2xl" aria-hidden="true">{a.emoji}</span>
                    {a.name}
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <p className="my-4 min-h-6 text-center font-bold" aria-live="polite">
            {feedback ? (
              <span className={feedback.ok ? "text-success" : "text-danger"}>{feedback.text}</span>
            ) : selectedAnimal ? (
              <span>Where does the {selectedAnimal.name.toLowerCase()} live?</span>
            ) : null}
          </p>

          <div className="grid gap-4 md:grid-cols-3">
            {HABITATS.map((h) => (
              <section
                key={h.id}
                aria-label={`${h.name} habitat`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(h.id);
                }}
                onDragLeave={() => setDragOver((d) => (d === h.id ? null : d))}
                onDrop={(e) => onDrop(e, h.id)}
                className={cn(
                  "rounded-3xl border-2 border-line p-3 transition-[transform,box-shadow]",
                  h.tone,
                  dragOver === h.id ? "-translate-y-1 shadow-pop-lg" : "shadow-pop",
                  feedback && !feedback.ok && feedback.habitat === h.id && "animate-shake",
                )}
              >
                <button
                  type="button"
                  onClick={() => selected !== null && place(selected, h.id)}
                  disabled={selected === null}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line/40 bg-surface/60 px-3 py-3 font-display text-lg font-bold enabled:hover:bg-surface disabled:cursor-default"
                  aria-label={selectedAnimal ? `Put ${selectedAnimal.name} in ${h.name}` : `${h.name} (select an animal first)`}
                >
                  <span className="text-2xl" aria-hidden="true">{h.emoji}</span> {h.name}
                </button>
                <ul className="mt-3 flex min-h-16 flex-wrap content-start gap-1.5" aria-label={`Animals in ${h.name}`}>
                  {placed[h.id].map((a) => (
                    <li key={a.id} className="inline-flex animate-pop-in items-center gap-1 rounded-xl border-2 border-line bg-surface px-2 py-1 text-sm font-bold">
                      <span aria-hidden="true">{a.emoji}</span> {a.name}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </>
      )}
    </GameShell>
  );
}

function habitatPhrase(h: Habitat) {
  return h === "Land" ? "on land" : h === "Air" ? "in the sky" : "in the water";
}
