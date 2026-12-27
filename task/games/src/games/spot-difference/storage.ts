import bundled from "./puzzles.json";
import type { Puzzle } from "./types";

/** Puzzles that ship with the app (images live in public/puzzles). */
export const BUNDLED_PUZZLES = bundled as Puzzle[];

const STORAGE_KEY = "pocket-playroom:diff-puzzles";

/** Puzzles made in the editor. Stored in this browser's localStorage only. */
export function loadUserPuzzles(): Puzzle[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as Puzzle[]).filter(isPuzzle) : [];
  } catch {
    return [];
  }
}

function isPuzzle(p: Puzzle): boolean {
  return Boolean(p && p.id && p.image1 && p.image2 && p.width > 0 && p.height > 0 && Array.isArray(p.differences));
}

export class StorageFullError extends Error {}

export function saveUserPuzzle(puzzle: Puzzle) {
  const next = [puzzle, ...loadUserPuzzles().filter((p) => p.id !== puzzle.id)];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch (err) {
    if (err instanceof DOMException && (err.name === "QuotaExceededError" || err.code === 22)) {
      throw new StorageFullError("Your browser storage is full. Delete an older puzzle or use smaller images.");
    }
    throw err;
  }
}

export function deleteUserPuzzle(id: string) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(loadUserPuzzles().filter((p) => p.id !== id)));
}

export function findPuzzle(id: string): { puzzle: Puzzle; isUser: boolean } | null {
  const b = BUNDLED_PUZZLES.find((p) => p.id === id);
  if (b) return { puzzle: b, isUser: false };
  const u = loadUserPuzzles().find((p) => p.id === id);
  return u ? { puzzle: u, isUser: true } : null;
}
