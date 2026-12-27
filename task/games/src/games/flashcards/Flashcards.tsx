import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check, RotateCcw, Shuffle, Undo2 } from "lucide-react";
import { GameShell } from "@/components/GameShell";
import { ResultPanel } from "@/components/ResultPanel";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { celebrate } from "@/lib/celebrate";
import { cn, shuffle } from "@/lib/utils";

type Card = { id: number; question: string; answer: string; note?: string };
type Topic = "math" | "french" | "science";

const DECKS: Record<Topic, Card[]> = {
  math: [
    { id: 1, question: "7 × 8", answer: "56" },
    { id: 2, question: "12 + 15", answer: "27" },
    { id: 3, question: "25 ÷ 5", answer: "5" },
    { id: 4, question: "9²", answer: "81" },
    { id: 5, question: "√144", answer: "12" },
    { id: 6, question: "3 × 9", answer: "27" },
    { id: 7, question: "48 ÷ 6", answer: "8" },
    { id: 8, question: "15 − 7", answer: "8" },
  ],
  french: [
    { id: 1, question: "Bonjour", answer: "Hello" },
    { id: 2, question: "Chat", answer: "Cat" },
    { id: 3, question: "Maison", answer: "House" },
    { id: 4, question: "École", answer: "School" },
    { id: 5, question: "Livre", answer: "Book" },
    { id: 6, question: "Jardin", answer: "Garden" },
    { id: 7, question: "Soleil", answer: "Sun" },
    { id: 8, question: "Lune", answer: "Moon" },
  ],
  science: [
    { id: 1, question: "H", answer: "Hydrogen", note: "Atomic number 1" },
    { id: 2, question: "O", answer: "Oxygen", note: "Atomic number 8" },
    { id: 3, question: "Fe", answer: "Iron", note: "Atomic number 26" },
    { id: 4, question: "Au", answer: "Gold", note: "Atomic number 79" },
    { id: 5, question: "Na", answer: "Sodium", note: "Atomic number 11" },
    { id: 6, question: "Cl", answer: "Chlorine", note: "Atomic number 17" },
    { id: 7, question: "He", answer: "Helium", note: "Atomic number 2" },
    { id: 8, question: "C", answer: "Carbon", note: "Atomic number 6" },
  ],
};

const TOPICS = [
  { value: "math", label: "🔢 Maths" },
  { value: "french", label: "🇫🇷 French" },
  { value: "science", label: "⚗️ Elements" },
] as const;

const PROMPT: Record<Topic, string> = {
  math: "What's the answer?",
  french: "What does this mean in English?",
  science: "Which element has this symbol?",
};

export default function Flashcards() {
  const [topic, setTopic] = useState<Topic>("math");
  const [deck, setDeck] = useState<Card[]>(DECKS.math);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState<Record<number, boolean>>({});

  const card = deck[index];
  const rated = Object.keys(known).length;
  const finished = deck.length > 0 && rated === deck.length;
  const knownCount = Object.values(known).filter(Boolean).length;

  useEffect(() => {
    if (finished && knownCount === deck.length) void celebrate();
  }, [finished, knownCount, deck.length]);

  const load = (t: Topic, cards: Card[] = DECKS[t]) => {
    setTopic(t);
    setDeck(cards);
    setIndex(0);
    setFlipped(false);
    setKnown({});
  };

  const go = (delta: number) => {
    setIndex((i) => Math.min(deck.length - 1, Math.max(0, i + delta)));
    setFlipped(false);
  };

  const rate = (knewIt: boolean) => {
    const next = { ...known, [card.id]: knewIt };
    setKnown(next);
    // Jump to the next card that hasn't been rated yet.
    const order = [...deck.slice(index + 1), ...deck.slice(0, index)];
    const target = order.find((c) => !(c.id in next));
    if (target) {
      setIndex(deck.indexOf(target));
      setFlipped(false);
    }
  };

  useEffect(() => {
    if (finished) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (flipped && (e.key === "k" || e.key === "K")) rate(true);
      else if (flipped && (e.key === "r" || e.key === "R")) rate(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (finished) {
    const review = deck.filter((c) => !known[c.id]);
    return (
      <GameShell game="flashcard">
        <ResultPanel
          title={review.length === 0 ? "You know the whole deck!" : "Deck complete"}
          stats={[
            { label: "Knew it", value: knownCount },
            { label: "To review", value: review.length },
          ]}
          actions={
            <>
              {review.length > 0 && (
                <Button onClick={() => load(topic, shuffle(review))}>
                  <Undo2 aria-hidden="true" /> Review {review.length} tricky {review.length === 1 ? "card" : "cards"}
                </Button>
              )}
              <Button variant="secondary" onClick={() => load(topic)}>
                <RotateCcw aria-hidden="true" /> Restart deck
              </Button>
            </>
          }
        />
      </GameShell>
    );
  }

  return (
    <GameShell game="flashcard">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Segmented label="Deck" value={topic} options={TOPICS} onChange={(t) => load(t)} />
        <Button variant="secondary" size="sm" onClick={() => load(topic, shuffle(deck))}>
          <Shuffle aria-hidden="true" /> Shuffle
        </Button>
      </div>

      <div className="mb-3 flex items-center justify-between text-sm font-bold">
        <span>
          Card {index + 1} of {deck.length}
        </span>
        <span className="text-ink-soft">
          {knownCount} known · {rated - knownCount} to review
        </span>
      </div>
      <div className="mb-5 flex gap-1" aria-hidden="true">
        {deck.map((c, i) => (
          <span
            key={c.id}
            className={cn(
              "h-2 flex-1 rounded-full border border-line/40",
              c.id in known ? (known[c.id] ? "bg-mint" : "bg-coral") : "bg-surface",
              i === index && "ring-2 ring-grape ring-offset-1",
            )}
          />
        ))}
      </div>

      <div className="mx-auto max-w-xl [perspective:1200px]">
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          aria-label={flipped ? `Answer: ${card.answer}${card.note ? `, ${card.note}` : ""}. Activate to show the question.` : `${card.question}. ${PROMPT[topic]} Activate to reveal the answer.`}
          className="relative block h-64 w-full rounded-3xl text-center sm:h-72"
        >
          <span
            className={cn(
              "relative block size-full transition-transform duration-500 [transform-style:preserve-3d]",
              flipped && "[transform:rotateY(180deg)]",
            )}
          >
            <span className="panel absolute inset-0 flex flex-col items-center justify-center gap-2 p-6 [backface-visibility:hidden]">
              <span className="text-sm font-bold uppercase tracking-wide text-ink-soft">{PROMPT[topic]}</span>
              <span className="font-display text-5xl font-bold sm:text-6xl">{card.question}</span>
              <span className="mt-2 text-sm text-ink-soft">Tap or press Space to flip</span>
            </span>
            <span className="panel absolute inset-0 flex flex-col items-center justify-center gap-2 bg-grape-soft p-6 [backface-visibility:hidden] [transform:rotateY(180deg)]">
              <span className="text-sm font-bold uppercase tracking-wide text-ink-soft">{card.question}</span>
              <span className="font-display text-5xl font-bold sm:text-6xl">{card.answer}</span>
              {card.note && <span className="text-ink-soft">{card.note}</span>}
            </span>
          </span>
        </button>

        <div className="mt-5 min-h-11">
          {flipped ? (
            <div className="flex animate-pop-in flex-wrap justify-center gap-3">
              <Button variant="danger" onClick={() => rate(false)}>
                <Undo2 aria-hidden="true" /> Still learning <kbd className="hidden text-xs opacity-70 sm:inline">R</kbd>
              </Button>
              <Button onClick={() => rate(true)} className="bg-success">
                <Check aria-hidden="true" /> Knew it <kbd className="hidden text-xs opacity-70 sm:inline">K</kbd>
              </Button>
            </div>
          ) : (
            <p className="text-center text-sm text-ink-soft">Think of the answer, then flip the card and rate yourself.</p>
          )}
        </div>

        <div className="mt-5 flex items-center justify-between">
          <Button variant="secondary" onClick={() => go(-1)} disabled={index === 0}>
            <ArrowLeft aria-hidden="true" /> Previous
          </Button>
          <Button variant="secondary" onClick={() => go(1)} disabled={index === deck.length - 1}>
            Next <ArrowRight aria-hidden="true" />
          </Button>
        </div>
      </div>
    </GameShell>
  );
}
