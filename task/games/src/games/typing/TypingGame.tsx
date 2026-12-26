import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Gauge, RotateCcw, Target, Timer } from "lucide-react";
import { GameShell } from "@/components/GameShell";
import { ResultPanel } from "@/components/ResultPanel";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { Stat } from "@/components/ui/stat";
import { celebrate } from "@/lib/celebrate";
import { cn, formatTime } from "@/lib/utils";

type Level = "easy" | "medium" | "hard";

const TEXTS: Record<Level, string[]> = {
  easy: [
    "The quick brown fox jumps over the lazy dog.",
    "How vexingly quick daft zebras jump.",
    "Bright vixens jump; dozy fowl quack.",
  ],
  medium: [
    "The five boxing wizards jump quickly to pack my red box with six dozen jugs of lemonade.",
    "Sphinx of black quartz, judge my vow while fixing broken mechanisms quickly.",
    "Two driven jocks help fax my big quiz while playing the exotic violin masterpiece.",
  ],
  hard: [
    "Waltz, nymph, for quick jigs vex Bud. Jackdaws love my big sphinx of quartz! How vexingly quick daft zebras jump?",
    "The job requires extra pluck and zeal from every young wage earner. Quick zephyrs blow, vexing daft Jim (at 9:45 a.m.).",
    "Six big devils from Japan quickly forgot how to waltz; my friend wove 12 plaid jackets before she quit in 2019.",
  ],
};

const LEVELS = [
  { value: "easy", label: "Easy" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard" },
] as const;

const pick = (level: Level, avoid?: string) => {
  const pool = TEXTS[level].filter((t) => t !== avoid);
  return pool[Math.floor(Math.random() * pool.length)];
};

/** Standard WPM: five characters = one word. */
const wpmOf = (chars: number, ms: number) => (ms > 0 ? Math.round(chars / 5 / (ms / 60000)) : 0);

export default function TypingGame() {
  const [level, setLevel] = useState<Level>("easy");
  const [text, setText] = useState(() => pick("easy"));
  const [input, setInput] = useState("");
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [finishedAt, setFinishedAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const [keystrokes, setKeystrokes] = useState({ total: 0, wrong: 0 });
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const running = startedAt !== null && finishedAt === null;
  const done = finishedAt !== null;
  const elapsed = startedAt ? (finishedAt ?? now) - startedAt : 0;
  const correctChars = [...input].filter((c, i) => c === text[i]).length;
  const accuracy = keystrokes.total ? Math.round(((keystrokes.total - keystrokes.wrong) / keystrokes.total) * 100) : 100;
  const wpm = wpmOf(correctChars, elapsed);
  const currentErrors = [...input].filter((c, i) => c !== text[i]).length;

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (done && accuracy >= 90) void celebrate();
  }, [done, accuracy]);

  const reset = (nextLevel: Level = level, newText = true) => {
    setLevel(nextLevel);
    if (newText) setText((t) => pick(nextLevel, t));
    setInput("");
    setStartedAt(null);
    setFinishedAt(null);
    setKeystrokes({ total: 0, wrong: 0 });
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const onChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    if (done) return;
    const value = e.target.value.replace(/\n/g, "").slice(0, text.length);
    const t = Date.now();
    if (startedAt === null && value.length > 0) {
      setStartedAt(t);
      setNow(t);
    }
    // Count newly typed characters (not deletions) for accuracy.
    if (value.length > input.length) {
      const added = value.slice(input.length);
      const wrong = [...added].filter((c, i) => c !== text[input.length + i]).length;
      setKeystrokes((k) => ({ total: k.total + added.length, wrong: k.wrong + wrong }));
    }
    setInput(value);
    if (value === text) {
      setFinishedAt(t);
      setNow(t);
    }
  };

  return (
    <GameShell
      game="typing"
      toolbar={
        <>
          <Stat icon={<Gauge />} label="Words per minute" value={`${wpm} wpm`} />
          <Stat icon={<Target />} label="Accuracy" value={`${accuracy}%`} />
          <Stat icon={<Timer />} label="Time" value={formatTime(elapsed / 1000)} />
        </>
      }
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Segmented label="Difficulty" value={level} options={LEVELS} onChange={(v) => reset(v)} />
        <Button variant="secondary" size="sm" onClick={() => reset()}>
          <RotateCcw aria-hidden="true" /> New text
        </Button>
      </div>

      {done ? (
        <ResultPanel
          title={accuracy >= 95 ? "Clean and quick!" : "Finished!"}
          stats={[
            { label: "WPM", value: wpm },
            { label: "Accuracy", value: `${accuracy}%` },
            { label: "Typos", value: keystrokes.wrong },
            { label: "Time", value: `${(elapsed / 1000).toFixed(1)}s` },
          ]}
          actions={
            <>
              <Button onClick={() => reset()}>
                <RotateCcw aria-hidden="true" /> Try another
              </Button>
              <Button variant="secondary" onClick={() => reset(level, false)}>
                Same text again
              </Button>
            </>
          }
        >
          {wpm >= 60 ? "That's faster than most people type." : "Practice the same text to beat your speed."}
        </ResultPanel>
      ) : (
        <div className="panel p-4 sm:p-6">
          <p
            className="rounded-2xl border-2 border-line/15 bg-paper p-4 font-mono text-lg leading-relaxed tracking-wide sm:p-5 sm:text-xl"
            aria-label="Text to type"
            onClick={() => inputRef.current?.focus()}
          >
            {[...text].map((ch, i) => {
              const typed = i < input.length;
              const ok = typed && input[i] === ch;
              return (
                <span
                  key={i}
                  className={cn(
                    "rounded-[3px]",
                    !typed && "text-ink-soft/80",
                    ok && "text-success",
                    typed && !ok && "bg-danger-soft text-danger underline decoration-2",
                    i === input.length && "bg-sun shadow-[inset_0_-3px_0_var(--color-ink)] text-ink",
                  )}
                >
                  {ch}
                </span>
              );
            })}
          </p>
          <label htmlFor="typing-input" className="mt-4 block text-sm font-bold">
            Type the text above. The timer starts with your first key.
          </label>
          <textarea
            id="typing-input"
            ref={inputRef}
            value={input}
            onChange={onChange}
            onPaste={(e) => e.preventDefault()}
            onDrop={(e) => e.preventDefault()}
            rows={2}
            autoFocus
            autoCapitalize="off"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="done"
            className="mt-1.5 w-full resize-none rounded-2xl border-2 border-line bg-surface p-3 font-mono text-lg shadow-pop-sm focus:outline-3 focus:outline-offset-2 focus:outline-grape"
            placeholder="Start typing…"
          />
          <p className="mt-2 text-sm text-ink-soft" aria-live="polite">
            {running
              ? currentErrors > 0
                ? `${currentErrors} ${currentErrors === 1 ? "typo" : "typos"} to fix. Backspace and retype.`
                : `${text.length - input.length} characters to go`
              : "Paste is turned off. No cheating!"}
          </p>
        </div>
      )}
    </GameShell>
  );
}
