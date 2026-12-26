import type { LucideIcon } from "lucide-react";
import { Brain, Globe2, Keyboard, Layers, Route as RouteIcon, ScanSearch, Shapes, PawPrint } from "lucide-react";

export type Difficulty = "Easy" | "Medium" | "Hard" | "Mixed";

export type GameMeta = {
  /** URL path relative to the app base, e.g. "quiz" → /task/games/quiz */
  path: string;
  title: string;
  description: string;
  skill: string;
  difficulty: Difficulty;
  minutes: string;
  icon: LucideIcon;
  /** Tailwind classes for the card's accent tile. */
  accent: string;
};

/**
 * Single source of truth for the hub grid and every game page header.
 * To add a game: add an entry here and a matching route in App.tsx.
 */
export const GAMES: GameMeta[] = [
  {
    path: "diff",
    title: "Spot the Difference",
    description: "Two pictures, a handful of sneaky edits. Tap every change before the clock runs out.",
    skill: "Visual attention",
    difficulty: "Mixed",
    minutes: "2–4",
    icon: ScanSearch,
    accent: "bg-coral-soft",
  },
  {
    path: "memory",
    title: "Memory Match",
    description: "Flip cards two at a time and pair up every animal in as few moves as you can.",
    skill: "Working memory",
    difficulty: "Easy",
    minutes: "2",
    icon: Brain,
    accent: "bg-grape-soft",
  },
  {
    path: "quiz",
    title: "World Knowledge Quiz",
    description: "Planets, capitals, painters and the periodic table, with a timer on every question.",
    skill: "General knowledge",
    difficulty: "Medium",
    minutes: "3",
    icon: Globe2,
    accent: "bg-sky-soft",
  },
  {
    path: "typing",
    title: "Typing Sprint",
    description: "Type a pangram as fast and cleanly as you can. Live WPM and accuracy as you go.",
    skill: "Typing speed",
    difficulty: "Mixed",
    minutes: "1",
    icon: Keyboard,
    accent: "bg-sun-soft",
  },
  {
    path: "maze",
    title: "Maze Runner",
    description: "Find your way through a freshly generated maze with the keyboard, a swipe or the D-pad.",
    skill: "Spatial planning",
    difficulty: "Mixed",
    minutes: "1–3",
    icon: RouteIcon,
    accent: "bg-mint-soft",
  },
  {
    path: "classification",
    title: "Habitat Sort",
    description: "Drag, or tap, each animal into the place it lives: land, sky or water.",
    skill: "Categorisation",
    difficulty: "Easy",
    minutes: "1",
    icon: PawPrint,
    accent: "bg-bubblegum-soft",
  },
  {
    path: "count",
    title: "Count & Sort",
    description: "Three little puzzles: count shapes, sort by colour and put numbers in order.",
    skill: "Number sense",
    difficulty: "Easy",
    minutes: "2",
    icon: Shapes,
    accent: "bg-sun-soft",
  },
  {
    path: "flashcard",
    title: "Flashcards",
    description: "Flip through maths, French and chemistry cards and keep track of what you know.",
    skill: "Recall",
    difficulty: "Easy",
    minutes: "2–5",
    icon: Layers,
    accent: "bg-mint-soft",
  },
];

export function getGame(path: string): GameMeta {
  const game = GAMES.find((g) => g.path === path);
  if (!game) throw new Error(`Unknown game: ${path}`);
  return game;
}
