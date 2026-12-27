import { useRef, useState, type ChangeEvent, type PointerEvent, type ReactElement } from "react";
import { Link } from "react-router";
import { AlertTriangle, ArrowRight, Circle, HardDrive, ImagePlus, Save, Sparkles, Square, Trash2, Triangle, Undo2 } from "lucide-react";
import { GameShell } from "@/components/GameShell";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-variants";
import { asset, cn } from "@/lib/utils";
import { ShapeOverlay } from "./ShapeOverlay";
import { saveUserPuzzle, StorageFullError } from "./storage";
import type { DifferenceArea, Puzzle, ShapeKind } from "./types";

/** Longest side of stored images. Keeps saved puzzles well inside localStorage limits. */
const MAX_SIDE = 900;
const MIN_AREA_SIZE = 6;

type Picture = { src: string; width: number; height: number; ratio: number };
type DragState = { side: 0 | 1; x0: number; y0: number; x1: number; y1: number };

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("That file couldn't be read as an image."));
    img.src = src;
  });
}

/** Draw an image onto a canvas at the given size and return a compact JPEG data URL. */
function toJpeg(img: HTMLImageElement, width: number, height: number): string {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available in this browser.");
  ctx.drawImage(img, 0, 0, width, height);
  return canvas.toDataURL("image/jpeg", 0.8);
}

async function readPicture(source: File | string): Promise<{ img: HTMLImageElement; ratio: number }> {
  const src =
    typeof source === "string"
      ? source
      : await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = () => reject(new Error("That file couldn't be read."));
          reader.readAsDataURL(source);
        });
  const img = await loadImage(src);
  return { img, ratio: img.naturalWidth / img.naturalHeight };
}

function areaFromDrag(shape: ShapeKind, d: DragState, id: string): DifferenceArea {
  const minX = Math.min(d.x0, d.x1);
  const minY = Math.min(d.y0, d.y1);
  const w = Math.abs(d.x1 - d.x0);
  const h = Math.abs(d.y1 - d.y0);
  const r = (n: number) => Math.round(n);
  if (shape === "circle") {
    // Drag from the centre outwards.
    return { id, shape, coordinates: { x: r(d.x0), y: r(d.y0), radius: r(Math.hypot(d.x1 - d.x0, d.y1 - d.y0)) } };
  }
  if (shape === "triangle") {
    // Base along the bottom of the dragged box, apex at the top centre.
    return { id, shape, coordinates: { x: r(minX), y: r(minY + h), width: r(w), height: r(h) } };
  }
  return { id, shape, coordinates: { x: r(minX), y: r(minY), width: r(w), height: r(h) } };
}

const SHAPES: { value: ShapeKind; label: string; icon: typeof Square; hint: string }[] = [
  { value: "rectangle", label: "Rectangle", icon: Square, hint: "Drag corner to corner" },
  { value: "circle", label: "Circle", icon: Circle, hint: "Drag from the centre out" },
  { value: "triangle", label: "Triangle", icon: Triangle, hint: "Drag a box; the point goes on top" },
];

export default function PuzzleEditor() {
  const [pictureA, setPictureA] = useState<Picture | null>(null);
  const [pictureB, setPictureB] = useState<Picture | null>(null);
  const [shape, setShape] = useState<ShapeKind>("rectangle");
  const [areas, setAreas] = useState<DifferenceArea[]>([]);
  const [drag, setDrag] = useState<DragState | null>(null);
  const [title, setTitle] = useState("");
  const [timeLimit, setTimeLimit] = useState(120);
  const [pointsPerFind, setPointsPerFind] = useState(100);
  const [penaltyPerMiss, setPenaltyPerMiss] = useState(25);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState<Puzzle | null>(null);
  const rawB = useRef<HTMLImageElement | null>(null);

  const ratioMismatch = pictureA && pictureB && Math.abs(pictureA.ratio - pictureB.ratio) / pictureA.ratio > 0.03;

  // Picture B is always resampled to A's exact size so both share one coordinate space.
  const fitB = (img: HTMLImageElement, a: Picture): Picture => ({
    src: toJpeg(img, a.width, a.height),
    width: a.width,
    height: a.height,
    ratio: img.naturalWidth / img.naturalHeight,
  });

  const setA = async (source: File | string) => {
    const { img, ratio } = await readPicture(source);
    const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const width = Math.round(img.naturalWidth * scale);
    const height = Math.round(img.naturalHeight * scale);
    const a = { src: toJpeg(img, width, height), width, height, ratio };
    setPictureA(a);
    setAreas([]);
    if (rawB.current) setPictureB(fitB(rawB.current, a));
  };

  const setB = async (source: File | string) => {
    const { img } = await readPicture(source);
    rawB.current = img;
    if (pictureA) setPictureB(fitB(img, pictureA));
    else setPictureB({ src: img.src, width: img.naturalWidth, height: img.naturalHeight, ratio: img.naturalWidth / img.naturalHeight });
  };

  const guard = async (fn: () => Promise<void>) => {
    setError(null);
    setBusy(true);
    try {
      await fn();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  const onFile = (e: ChangeEvent<HTMLInputElement>, which: "a" | "b") => {
    const file = e.target.files?.[0];
    if (!file) return;
    void guard(() => (which === "a" ? setA(file) : setB(file)));
  };

  const loadSample = () =>
    guard(async () => {
      setTitle((t) => t || "My beach puzzle");
      // Load A first so B is resampled to its size.
      const { img, ratio } = await readPicture(asset("puzzles/beach-a.jpg"));
      const a = { src: toJpeg(img, img.naturalWidth, img.naturalHeight), width: img.naturalWidth, height: img.naturalHeight, ratio };
      setPictureA(a);
      setAreas([]);
      const b = await readPicture(asset("puzzles/beach-b.jpg"));
      rawB.current = b.img;
      setPictureB(fitB(b.img, a));
    });

  // ----- drawing -----
  const toRef = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const a = pictureA!;
    return {
      x: Math.min(a.width, Math.max(0, ((e.clientX - rect.left) / rect.width) * a.width)),
      y: Math.min(a.height, Math.max(0, ((e.clientY - rect.top) / rect.height) * a.height)),
    };
  };
  const onDown = (e: PointerEvent<HTMLDivElement>, side: 0 | 1) => {
    if (!pictureA) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = toRef(e);
    setDrag({ side, x0: p.x, y0: p.y, x1: p.x, y1: p.y });
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag) return;
    const p = toRef(e);
    setDrag({ ...drag, x1: p.x, y1: p.y });
  };
  const onUp = () => {
    if (!drag) return;
    const size = Math.max(Math.abs(drag.x1 - drag.x0), Math.abs(drag.y1 - drag.y0));
    if (size >= MIN_AREA_SIZE) setAreas((list) => [...list, areaFromDrag(shape, drag, crypto.randomUUID())]);
    setDrag(null);
  };

  const draft = drag ? areaFromDrag(shape, drag, "draft") : null;

  const canSave = Boolean(pictureA && pictureB && areas.length > 0 && title.trim());

  const save = () => {
    if (!pictureA || !pictureB) return;
    setError(null);
    const puzzle: Puzzle = {
      id: crypto.randomUUID(),
      title: title.trim(),
      image1: pictureA.src,
      image2: pictureB.src,
      width: pictureA.width,
      height: pictureA.height,
      timeLimit: clamp(timeLimit, 15, 900),
      pointsPerFind: clamp(pointsPerFind, 1, 1000),
      penaltyPerMiss: clamp(penaltyPerMiss, 0, 1000),
      differences: areas,
      createdAt: new Date().toISOString(),
    };
    try {
      saveUserPuzzle(puzzle);
      setSaved(puzzle);
    } catch (err) {
      setError(err instanceof StorageFullError ? err.message : "Couldn't save the puzzle in this browser.");
    }
  };

  const reset = () => {
    setPictureA(null);
    setPictureB(null);
    rawB.current = null;
    setAreas([]);
    setTitle("");
    setSaved(null);
  };

  if (saved) {
    return (
      <GameShell game="diff" title="Puzzle saved">
        <div className="panel animate-pop-in bg-mint-soft p-8 text-center" role="status">
          <h2 className="text-2xl font-bold">“{saved.title}” is ready to play</h2>
          <p className="mt-2 text-ink-soft">It&apos;s stored in this browser&apos;s localStorage and listed under “Your puzzles”.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to={`/diff/play/${saved.id}`} className={buttonVariants()}>
              Play it now <ArrowRight aria-hidden="true" />
            </Link>
            <Link to="/diff" className={buttonVariants({ variant: "secondary" })}>
              All puzzles
            </Link>
            <Button variant="secondary" onClick={reset}>
              Make another
            </Button>
          </div>
        </div>
      </GameShell>
    );
  }

  const activeShape = SHAPES.find((s) => s.value === shape)!;

  return (
    <GameShell
      game="diff"
      title="Create your own puzzle"
      wide
      toolbar={
        <Link to="/diff" className={buttonVariants({ variant: "secondary" })}>
          Browse puzzles
        </Link>
      }
    >
      <p className="mb-5 flex max-w-3xl items-start gap-2 rounded-2xl border-2 border-line/15 bg-surface/70 p-3 text-sm text-ink-soft">
        <HardDrive className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <span>
          Puzzles are saved in <strong className="text-ink">this browser only</strong> (localStorage). Nothing is uploaded
          anywhere. Images are resized to {MAX_SIDE}px so several puzzles fit.
        </span>
      </p>

      {/* Step 1 */}
      <section aria-labelledby="step1" className="panel p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="step1" className="text-lg font-bold">1 · Choose two pictures</h2>
          <Button variant="sun" size="sm" onClick={() => void loadSample()} disabled={busy}>
            <Sparkles aria-hidden="true" /> Try with sample images
          </Button>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {(["a", "b"] as const).map((which) => (
            <label key={which} className="block">
              <span className="mb-1 block font-bold">{which === "a" ? "Original picture" : "Changed picture"}</span>
              <span className="flex items-center gap-3 rounded-2xl border-2 border-dashed border-line/40 bg-paper p-3 focus-within:border-grape">
                <ImagePlus className="size-6 shrink-0 text-ink-soft" aria-hidden="true" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => onFile(e, which)}
                  className="w-full min-w-0 text-sm file:mr-3 file:cursor-pointer file:rounded-xl file:border-2 file:border-line file:bg-surface file:px-3 file:py-1.5 file:font-bold"
                />
              </span>
            </label>
          ))}
        </div>
        {ratioMismatch && (
          <p className="mt-3 flex items-start gap-2 text-sm font-bold text-danger" role="alert">
            <AlertTriangle className="size-4 shrink-0" aria-hidden="true" /> These pictures have different shapes, so the
            changed one will be stretched to match. Use two crops of the same size for best results.
          </p>
        )}
      </section>

      {/* Step 2 */}
      <section aria-labelledby="step2" className={cn("panel mt-5 p-4 sm:p-6", !pictureA && "opacity-60")}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="step2" className="text-lg font-bold">2 · Mark each difference</h2>
          <fieldset className="flex flex-wrap items-center gap-2">
            <legend className="sr-only">Shape to draw</legend>
            {SHAPES.map((s) => (
              <label
                key={s.value}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-line px-3 py-1.5 text-sm font-bold has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-grape",
                  shape === s.value ? "bg-ink text-white" : "bg-surface",
                )}
              >
                <input type="radio" name="shape" className="sr-only" checked={shape === s.value} onChange={() => setShape(s.value)} />
                <s.icon className="size-4" aria-hidden="true" /> {s.label}
              </label>
            ))}
          </fieldset>
        </div>
        <p className="mt-2 text-sm text-ink-soft">
          Drag on either picture to outline a change. {activeShape.hint}. Make areas a little bigger than the change so it&apos;s fair to tap.
        </p>

        {pictureA ? (
          <div className="mt-4 grid grid-cols-2 gap-2 sm:gap-4">
            {[pictureA, pictureB].map((pic, side) => (
              <div key={side} className="min-w-0">
                <div
                  className="relative cursor-crosshair touch-none select-none overflow-hidden rounded-xl border-2 border-line bg-paper-deep"
                  style={{ aspectRatio: `${pictureA.width} / ${pictureA.height}` }}
                  onPointerDown={(e) => onDown(e, side as 0 | 1)}
                  onPointerMove={onMove}
                  onPointerUp={onUp}
                  onPointerCancel={() => setDrag(null)}
                >
                  {pic ? (
                    <img src={pic.src} alt={side === 0 ? "Original picture" : "Changed picture"} draggable={false} className="pointer-events-none block size-full object-fill" />
                  ) : (
                    <span className="grid size-full place-items-center p-4 text-center text-sm text-ink-soft">Add the changed picture</span>
                  )}
                  <ShapeOverlay
                    width={pictureA.width}
                    height={pictureA.height}
                    items={[
                      ...areas.map((area, i) => ({ area, tone: "found" as const, index: i + 1 })),
                      ...(draft ? [{ area: draft, tone: "draft" as const }] : []),
                    ]}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 rounded-2xl border-2 border-dashed border-line/30 p-6 text-center text-ink-soft">Add the original picture first.</p>
        )}

        {areas.length > 0 && (
          <ol className="mt-4 space-y-2">
            {areas.map((a, i) => (
              <li key={a.id} className="flex items-center gap-2">
                <span className="grid size-7 shrink-0 place-items-center rounded-full border-2 border-line bg-mint font-display text-sm font-bold">{i + 1}</span>
                <label className="sr-only" htmlFor={`label-${a.id}`}>Description for difference {i + 1}</label>
                <input
                  id={`label-${a.id}`}
                  placeholder={`Describe difference ${i + 1} (optional, used for hints)`}
                  value={a.label ?? ""}
                  onChange={(e) => setAreas((list) => list.map((x) => (x.id === a.id ? { ...x, label: e.target.value } : x)))}
                  className="h-10 min-w-0 flex-1 rounded-xl border-2 border-line/30 bg-surface px-3 focus:border-grape"
                />
                <span className="hidden text-xs font-bold uppercase text-ink-soft sm:inline">{a.shape}</span>
                <Button variant="danger" size="sm" onClick={() => setAreas((list) => list.filter((x) => x.id !== a.id))} aria-label={`Remove difference ${i + 1}`}>
                  <Trash2 aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ol>
        )}
        {areas.length > 0 && (
          <Button variant="ghost" size="sm" className="mt-2" onClick={() => setAreas((list) => list.slice(0, -1))}>
            <Undo2 aria-hidden="true" /> Undo last area
          </Button>
        )}
      </section>

      {/* Step 3 */}
      <section aria-labelledby="step3" className="panel mt-5 p-4 sm:p-6">
        <h2 id="step3" className="text-lg font-bold">3 · Name it and set the rules</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Puzzle name" className="sm:col-span-2 lg:col-span-1">
            <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={60} placeholder="e.g. Sunny garden" required />
          </Field>
          <Field label="Time limit (seconds)">
            <input type="number" min={15} max={900} value={timeLimit} onChange={(e) => setTimeLimit(e.target.valueAsNumber || 0)} />
          </Field>
          <Field label="Points per find">
            <input type="number" min={1} max={1000} value={pointsPerFind} onChange={(e) => setPointsPerFind(e.target.valueAsNumber || 0)} />
          </Field>
          <Field label="Penalty per miss">
            <input type="number" min={0} max={1000} value={penaltyPerMiss} onChange={(e) => setPenaltyPerMiss(e.target.valueAsNumber || 0)} />
          </Field>
        </div>
        {error && (
          <p className="mt-4 flex items-center gap-2 font-bold text-danger" role="alert">
            <AlertTriangle className="size-4" aria-hidden="true" /> {error}
          </p>
        )}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button size="lg" onClick={save} disabled={!canSave}>
            <Save aria-hidden="true" /> Save puzzle
          </Button>
          {!canSave && (
            <p className="text-sm text-ink-soft">
              {!pictureA || !pictureB ? "Add both pictures" : areas.length === 0 ? "Mark at least one difference" : "Give it a name"} to save.
            </p>
          )}
        </div>
      </section>
    </GameShell>
  );
}

function Field({ label, children, className }: { label: string; children: ReactElement; className?: string }) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1 block text-sm font-bold">{label}</span>
      <span className="block [&>input]:h-11 [&>input]:w-full [&>input]:rounded-xl [&>input]:border-2 [&>input]:border-line/30 [&>input]:bg-surface [&>input]:px-3 [&>input]:focus:border-grape">
        {children}
      </span>
    </label>
  );
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, Math.round(n) || min));
}
