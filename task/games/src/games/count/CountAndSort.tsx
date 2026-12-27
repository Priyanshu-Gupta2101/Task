import { useEffect, useState, type DragEvent, type ElementType } from "react";
import { Circle, Heart, Hexagon, RotateCcw, Square, Star, Target, Triangle, XCircle } from "lucide-react";
import { GameShell } from "@/components/GameShell";
import { ResultPanel } from "@/components/ResultPanel";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { Stat } from "@/components/ui/stat";
import { celebrate } from "@/lib/celebrate";
import { cn, shuffle } from "@/lib/utils";

type Mode = "counting" | "sorting" | "sequence";
const MODES = [
  { value: "counting", label: "Counting" },
  { value: "sorting", label: "Colour sort" },
  { value: "sequence", label: "Number order" },
] as const;

const INSTRUCTIONS: Record<Mode, string> = {
  counting: "Count the shapes on each tile and put it in the matching number box.",
  sorting: "Put every shape in the box of the same colour.",
  sequence: "Put the numbers in order, from smallest to largest.",
};

type ShapeType = "star" | "circle" | "square" | "triangle" | "heart" | "hexagon";
const ICONS: Record<ShapeType, ElementType> = { star: Star, circle: Circle, square: Square, triangle: Triangle, heart: Heart, hexagon: Hexagon };
const TYPES = Object.keys(ICONS) as ShapeType[];

type ColourId = "coral" | "sky" | "sun";
const COLOURS: Record<ColourId, { name: string; text: string; bg: string }> = {
  coral: { name: "Red", text: "text-coral", bg: "bg-coral-soft" },
  sky: { name: "Blue", text: "text-sky", bg: "bg-sky-soft" },
  sun: { name: "Yellow", text: "text-sun", bg: "bg-sun-soft" },
};

type Item = { id: string; key: string; label: string; shape: ShapeType; colour: ColourId; count: number; value?: number };
type Zone = { key: string; label: string; tone: string; items: Item[] };

const rand = <T,>(xs: readonly T[]) => xs[Math.floor(Math.random() * xs.length)];

function makeRound(mode: Mode): { items: Item[]; zones: Zone[] } {
  if (mode === "counting") {
    const counts = shuffle([1, 2, 3, 4, 1, 2, 3, 4]);
    const items = counts.map((n, i) => {
      const shape = rand(TYPES);
      const colour = rand(Object.keys(COLOURS) as ColourId[]);
      return { id: `c${i}`, key: String(n), label: `${n} ${shape}${n > 1 ? "s" : ""}`, shape, colour, count: n };
    });
    const zones = [1, 2, 3, 4].map((n) => ({ key: String(n), label: String(n), tone: "bg-surface", items: [] }));
    return { items, zones };
  }
  if (mode === "sorting") {
    const colours = Object.keys(COLOURS) as ColourId[];
    const items = shuffle(colours.flatMap((c) => [0, 1, 2].map((k) => ({ c, k })))).map(({ c }, i) => {
      const shape = rand(TYPES);
      return { id: `s${i}`, key: c, label: `${COLOURS[c].name.toLowerCase()} ${shape}`, shape, colour: c, count: 1 };
    });
    const zones = colours.map((c) => ({ key: c, label: COLOURS[c].name, tone: COLOURS[c].bg, items: [] }));
    return { items, zones };
  }
  const values = shuffle(Array.from({ length: 30 }, (_, i) => i + 1)).slice(0, 5);
  const sorted = [...values].sort((a, b) => a - b);
  const items = values.map((v, i) => ({
    id: `n${i}`,
    key: String(sorted.indexOf(v)),
    label: String(v),
    shape: "circle" as ShapeType,
    colour: "sky" as ColourId,
    count: 0,
    value: v,
  }));
  const ordinals = ["1st", "2nd", "3rd", "4th", "5th"];
  const zones = ordinals.map((o, i) => ({ key: String(i), label: i === 0 ? `${o} · smallest` : i === 4 ? `${o} · largest` : o, tone: "bg-surface", items: [] }));
  return { items, zones };
}

function Tile({ item, small = false }: { item: Item; small?: boolean }) {
  if (item.value !== undefined) {
    return <span className={cn("font-display font-bold tabular-nums", small ? "text-xl" : "text-3xl")}>{item.value}</span>;
  }
  const Icon = ICONS[item.shape];
  const c = COLOURS[item.colour];
  return (
    <span className={cn("grid gap-0.5", item.count > 1 ? "grid-cols-2" : "grid-cols-1")} aria-hidden="true">
      {Array.from({ length: item.count }, (_, i) => (
        <Icon key={i} className={cn(c.text, "fill-current stroke-ink", small ? "size-4" : item.count > 1 ? "size-6" : "size-9")} strokeWidth={1.75} />
      ))}
    </span>
  );
}

export default function CountAndSort() {
  const [mode, setMode] = useState<Mode>("counting");
  const [round, setRound] = useState(() => makeRound("counting"));
  const [selected, setSelected] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [flash, setFlash] = useState<{ zone: string; ok: boolean; n: number } | null>(null);
  const [dragOver, setDragOver] = useState<string | null>(null);

  const total = round.items.length + round.zones.reduce((n, z) => n + z.items.length, 0);
  const done = round.items.length === 0;

  useEffect(() => {
    if (done && mistakes === 0) void celebrate();
  }, [done, mistakes]);

  const restart = (m: Mode = mode) => {
    setMode(m);
    setRound(makeRound(m));
    setSelected(null);
    setMistakes(0);
    setFlash(null);
  };

  const place = (itemId: string, zoneKey: string) => {
    const item = round.items.find((i) => i.id === itemId);
    if (!item) return;
    const ok = item.key === zoneKey;
    setFlash((f) => ({ zone: zoneKey, ok, n: (f?.n ?? 0) + 1 }));
    if (!ok) {
      setMistakes((m) => m + 1);
      return;
    }
    setSelected(null);
    setRound((r) => ({
      items: r.items.filter((i) => i.id !== itemId),
      zones: r.zones.map((z) => (z.key === zoneKey ? { ...z, items: [...z.items, item] } : z)),
    }));
  };

  const onDrop = (e: DragEvent<HTMLElement>, zoneKey: string) => {
    e.preventDefault();
    setDragOver(null);
    const id = e.dataTransfer.getData("text/plain");
    if (id) place(id, zoneKey);
  };

  const selectedItem = round.items.find((i) => i.id === selected);

  return (
    <GameShell
      game="count"
      toolbar={
        <>
          <Stat icon={<Target />} label="Placed" value={`${total - round.items.length}/${total}`} />
          <Stat icon={<XCircle />} label="Mistakes" value={mistakes} />
          <Button variant="secondary" size="icon" onClick={() => restart()} aria-label="New round">
            <RotateCcw aria-hidden="true" />
          </Button>
        </>
      }
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Segmented label="Game mode" value={mode} options={MODES} onChange={(m) => restart(m)} />
        <p className="text-sm text-ink-soft">{INSTRUCTIONS[mode]}</p>
      </div>

      {done ? (
        <ResultPanel
          title={mistakes === 0 ? "Perfect round!" : "Round complete!"}
          stats={[
            { label: "Placed", value: total },
            { label: "Mistakes", value: mistakes },
          ]}
          actions={
            <>
              <Button onClick={() => restart()}>
                <RotateCcw aria-hidden="true" /> New round
              </Button>
              <Button variant="secondary" onClick={() => restart(mode === "counting" ? "sorting" : mode === "sorting" ? "sequence" : "counting")}>
                Try {mode === "counting" ? "colour sort" : mode === "sorting" ? "number order" : "counting"}
              </Button>
            </>
          }
        />
      ) : (
        <>
          <section aria-label="Pieces to place" className="panel p-4">
            <ul className="flex flex-wrap justify-center gap-3">
              {round.items.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData("text/plain", item.id);
                      setSelected(item.id);
                    }}
                    onClick={() => setSelected((s) => (s === item.id ? null : item.id))}
                    aria-pressed={selected === item.id}
                    aria-label={item.value !== undefined ? `Number ${item.value}` : `${item.label}`}
                    className={cn(
                      "grid size-20 cursor-grab place-items-center rounded-2xl border-2 border-line transition-[transform,box-shadow] sm:size-22",
                      selected === item.id ? "-translate-y-1 bg-sun shadow-pop" : "bg-surface shadow-pop-sm hover:-translate-y-0.5",
                    )}
                  >
                    <Tile item={item} />
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <p className="my-4 min-h-6 text-center text-sm font-bold text-ink-soft" aria-live="polite">
            {flash && !flash.ok ? (
              <span className="text-danger">Not that one. Try another box.</span>
            ) : selectedItem ? (
              "Now tap the box it belongs in."
            ) : (
              "Tap a piece, then tap a box. Or drag it."
            )}
          </p>

          <div className={cn("grid gap-3", round.zones.length === 5 ? "grid-cols-2 sm:grid-cols-5" : round.zones.length === 4 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-1 sm:grid-cols-3")}>
            {round.zones.map((z) => (
              <section
                key={z.key}
                aria-label={`Box ${z.label}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(z.key);
                }}
                onDragLeave={() => setDragOver((d) => (d === z.key ? null : d))}
                onDrop={(e) => onDrop(e, z.key)}
                className={cn(
                  "flex flex-col rounded-3xl border-2 border-line p-2.5 transition-[transform,box-shadow]",
                  z.tone,
                  dragOver === z.key ? "-translate-y-1 shadow-pop-lg" : "shadow-pop",
                  flash?.zone === z.key && !flash.ok && "animate-shake",
                )}
              >
                <button
                  type="button"
                  onClick={() => selected && place(selected, z.key)}
                  disabled={!selected}
                  className="rounded-2xl border-2 border-dashed border-line/40 bg-surface/70 px-2 py-2 font-display text-lg font-bold enabled:hover:bg-surface disabled:cursor-default"
                  aria-label={selectedItem ? `Put it in box ${z.label}` : `Box ${z.label} (select a piece first)`}
                >
                  {z.label}
                </button>
                <ul className="mt-2 flex min-h-12 flex-wrap content-start justify-center gap-1.5">
                  {z.items.map((i) => (
                    <li key={i.id} className="grid animate-pop-in place-items-center rounded-xl border-2 border-line bg-surface p-1.5">
                      <Tile item={i} small />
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
