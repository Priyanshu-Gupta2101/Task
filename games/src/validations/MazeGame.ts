export type CellType = "wall" | "path" | "player" | "goal";
export type Difficulty = "easy" | "medium" | "hard";

export interface Position {
  x: number;
  y: number;
}
