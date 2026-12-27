import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Check, CheckCircle2, Flame, RotateCcw, Timer, X, XCircle } from "lucide-react";
import { GameShell } from "@/components/GameShell";
import { ResultPanel } from "@/components/ResultPanel";
import { Button } from "@/components/ui/button";
import { Stat } from "@/components/ui/stat";
import { celebrate } from "@/lib/celebrate";
import { asset, cn, shuffle } from "@/lib/utils";
import rawConfig from "./quiz.json";

export type QuizOption = { text: string; image?: string; badge?: string };
export type QuizQuestion = {
  id: number;
  question: string;
  questionImage?: string;
  options: QuizOption[];
  /** One entry = single choice. Several entries = "select all that apply". */
  correctAnswers: string[];
  explanation?: string;
};
export type QuizConfig = {
  title: string;
  description?: string;
  settings: { randomizeQuestions: boolean; randomizeOptions: boolean; passingScore: number; timeLimit?: number };
  messages: Partial<Record<"correctAnswer" | "wrongAnswer" | "timeUp" | "pass" | "fail", string>>;
  questions: QuizQuestion[];
};

const config = rawConfig as QuizConfig;

const prepare = (c: QuizConfig): QuizQuestion[] => {
  const qs = c.settings.randomizeQuestions ? shuffle(c.questions) : [...c.questions];
  return c.settings.randomizeOptions ? qs.map((q) => ({ ...q, options: shuffle(q.options) })) : qs;
};

type Outcome = "correct" | "wrong" | "timeout";

export default function QuizGame() {
  const limit = config.settings.timeLimit ?? null;
  const [questions, setQuestions] = useState(() => prepare(config));
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [stats, setStats] = useState({ correct: 0, streak: 0, bestStreak: 0 });
  const [timeLeft, setTimeLeft] = useState(limit ?? 0);
  const [finished, setFinished] = useState(false);

  const q = questions[index];
  const multi = q.correctAnswers.length > 1;
  const answered = outcome !== null;

  const submit = useCallback(
    (picked: string[], timedOut = false) => {
      if (outcome) return;
      const ok =
        !timedOut &&
        picked.length === q.correctAnswers.length &&
        q.correctAnswers.every((a) => picked.includes(a));
      setOutcome(timedOut ? "timeout" : ok ? "correct" : "wrong");
      setStats((s) => {
        const streak = ok ? s.streak + 1 : 0;
        return { correct: s.correct + (ok ? 1 : 0), streak, bestStreak: Math.max(s.bestStreak, streak) };
      });
    },
    [outcome, q],
  );

  // Per-question countdown; pauses once the question is answered.
  const onTimeUp = useRef(() => {});
  useEffect(() => {
    onTimeUp.current = () => submit(selected, true);
  }, [submit, selected]);
  useEffect(() => {
    if (limit === null || answered || finished) return;
    let remaining = limit;
    const id = window.setInterval(() => {
      remaining -= 1;
      setTimeLeft(Math.max(0, remaining));
      if (remaining <= 0) {
        window.clearInterval(id);
        onTimeUp.current();
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [limit, answered, finished, index]);

  const toggle = useCallback(
    (text: string) => {
      if (answered) return;
      if (multi) {
        setSelected((prev) => (prev.includes(text) ? prev.filter((t) => t !== text) : [...prev, text]));
      } else {
        // Single-choice questions lock in on the first pick.
        setSelected([text]);
        submit([text]);
      }
    },
    [answered, multi, submit],
  );

  const next = useCallback(() => {
    if (index < questions.length - 1) {
      setIndex((i) => i + 1);
      setSelected([]);
      setOutcome(null);
      setTimeLeft(limit ?? 0);
    } else {
      setFinished(true);
    }
  }, [index, questions.length, limit]);

  const percent = Math.round((stats.correct / questions.length) * 100);
  const passed = percent >= config.settings.passingScore;

  useEffect(() => {
    if (finished && passed) void celebrate();
  }, [finished, passed]);

  // Keyboard: 1–4 pick an option, Enter submits / continues.
  useEffect(() => {
    if (finished) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const n = Number(e.key);
      if (n >= 1 && n <= q.options.length) {
        toggle(q.options[n - 1].text);
      } else if (e.key === "Enter" && !(e.target instanceof HTMLButtonElement)) {
        if (answered) next();
        else if (multi && selected.length) submit(selected);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [finished, q, toggle, answered, next, multi, selected, submit]);

  const restart = () => {
    setQuestions(prepare(config));
    setIndex(0);
    setSelected([]);
    setOutcome(null);
    setStats({ correct: 0, streak: 0, bestStreak: 0 });
    setTimeLeft(limit ?? 0);
    setFinished(false);
  };

  if (finished) {
    return (
      <GameShell game="quiz">
        <ResultPanel
          tone={passed ? "win" : "neutral"}
          title={passed ? (config.messages.pass ?? "You passed!") : (config.messages.fail ?? "Quiz complete")}
          stats={[
            { label: "Score", value: `${percent}%` },
            { label: "Correct", value: `${stats.correct}/${questions.length}` },
            { label: "Best streak", value: stats.bestStreak },
            { label: "Pass mark", value: `${config.settings.passingScore}%` },
          ]}
          actions={
            <Button onClick={restart}>
              <RotateCcw aria-hidden="true" /> Play again
            </Button>
          }
        />
      </GameShell>
    );
  }

  const timePct = limit ? (timeLeft / limit) * 100 : 0;

  return (
    <GameShell
      game="quiz"
      toolbar={
        <>
          {limit !== null && (
            <Stat icon={<Timer />} label="Seconds left" value={`${timeLeft}s`} className={cn(timeLeft <= 5 && !answered && "bg-coral-soft")} />
          )}
          <Stat icon={<CheckCircle2 />} label="Correct" value={stats.correct} />
          <Stat icon={<XCircle />} label="Wrong" value={index + (answered ? 1 : 0) - stats.correct} />
        </>
      }
    >
      <div className="panel overflow-hidden">
        <div className="border-b-2 border-line bg-sky-soft px-5 py-3">
          <div className="flex items-center justify-between gap-3 text-sm font-bold">
            <span>
              Question {index + 1} of {questions.length}
            </span>
            {stats.streak > 1 && (
              <span className="inline-flex items-center gap-1">
                <Flame className="size-4 text-coral" aria-hidden="true" /> {stats.streak} in a row
              </span>
            )}
          </div>
          <div
            className="mt-2 h-2.5 overflow-hidden rounded-full border-2 border-line bg-surface"
            role="progressbar"
            aria-label="Quiz progress"
            aria-valuemin={0}
            aria-valuemax={questions.length}
            aria-valuenow={index + (answered ? 1 : 0)}
          >
            <div className="h-full bg-grape transition-[width] duration-500" style={{ width: `${((index + (answered ? 1 : 0)) / questions.length) * 100}%` }} />
          </div>
          {limit !== null && (
            <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-ink/10" aria-hidden="true">
              <div
                className={cn("h-full transition-[width] duration-1000 ease-linear", timeLeft <= 5 ? "bg-coral" : "bg-mint")}
                style={{ width: `${answered ? 0 : timePct}%` }}
              />
            </div>
          )}
        </div>

        <div className="p-5 sm:p-6">
          <div className={cn("grid gap-5", q.questionImage && "sm:grid-cols-[1fr_180px] sm:items-center")}>
            <div>
              <h2 className="text-2xl font-bold leading-snug sm:text-[1.7rem]" id="question">{q.question}</h2>
              <p className="mt-1 text-sm font-bold text-ink-soft">
                {multi ? "Select all that apply, then check your answer." : "Pick one answer."}{" "}
                <span className="hidden sm:inline">Keys 1–{q.options.length} work too.</span>
              </p>
            </div>
            {q.questionImage && (
              <img
                src={asset(q.questionImage)}
                alt=""
                className="h-36 w-full rounded-2xl border-2 border-line object-cover sm:h-32"
              />
            )}
          </div>

          <ul className="mt-5 grid gap-3 sm:grid-cols-2" role="group" aria-labelledby="question">
            {q.options.map((o, i) => {
              const isSel = selected.includes(o.text);
              const isRight = q.correctAnswers.includes(o.text);
              const state = !answered ? (isSel ? "selected" : "idle") : isRight ? "right" : isSel ? "wrong" : "dim";
              return (
                <li key={o.text}>
                  <button
                    type="button"
                    onClick={() => toggle(o.text)}
                    aria-pressed={isSel}
                    aria-disabled={answered}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-2xl border-2 border-line p-2.5 text-left font-bold transition-[transform,box-shadow,background-color]",
                      state === "idle" && "bg-surface shadow-pop-sm hover:-translate-y-0.5 hover:shadow-pop",
                      state === "selected" && "bg-grape-soft shadow-pop",
                      state === "right" && "bg-success-soft",
                      state === "wrong" && "bg-danger-soft animate-shake",
                      state === "dim" && "bg-surface opacity-60",
                      answered && "cursor-default",
                    )}
                  >
                    <span className="grid size-8 shrink-0 place-items-center rounded-xl border-2 border-line bg-paper font-display text-sm" aria-hidden="true">
                      {i + 1}
                    </span>
                    {o.image ? (
                      <img src={asset(o.image)} alt="" className="size-12 shrink-0 rounded-xl border-2 border-line object-cover" />
                    ) : o.badge ? (
                      <span className="grid size-12 shrink-0 place-items-center rounded-xl border-2 border-line bg-sun-soft font-display text-lg" aria-hidden="true">
                        {o.badge}
                      </span>
                    ) : null}
                    <span className="flex-1">{o.text}</span>
                    {state === "right" && <Check className="size-5 text-success" aria-label="Correct answer" />}
                    {state === "wrong" && <X className="size-5 text-danger" aria-label="Your answer, incorrect" />}
                    {multi && !answered && (
                      <span className={cn("size-5 shrink-0 rounded-md border-2 border-line", isSel && "bg-grape")} aria-hidden="true" />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>

          <div aria-live="polite">
            {answered && (
              <div
                className={cn(
                  "mt-5 animate-pop-in rounded-2xl border-2 border-line p-4",
                  outcome === "correct" ? "bg-success-soft" : "bg-danger-soft",
                )}
              >
                <p className={cn("font-display text-lg font-bold", outcome === "correct" ? "text-success" : "text-danger")}>
                  {outcome === "correct"
                    ? config.messages.correctAnswer
                    : outcome === "timeout"
                      ? config.messages.timeUp
                      : config.messages.wrongAnswer}
                </p>
                {q.explanation && <p className="mt-1">{q.explanation}</p>}
              </div>
            )}
          </div>

          <div className="mt-5 flex justify-end">
            {!answered && multi && (
              <Button onClick={() => submit(selected)} disabled={selected.length === 0}>
                Check answer
              </Button>
            )}
            {answered && (
              <Button onClick={next} autoFocus>
                {index === questions.length - 1 ? "See results" : "Next question"} <ArrowRight aria-hidden="true" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </GameShell>
  );
}
