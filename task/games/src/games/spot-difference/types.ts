export type ShapeKind = "rectangle" | "circle" | "triangle";

/**
 * Hit areas live in the puzzle's reference pixel space (`Puzzle.width` × `Puzzle.height`).
 * - rectangle: `x`,`y` = top-left corner, plus `width` × `height`
 * - circle:    `x`,`y` = centre, plus `radius`
 * - triangle:  `x`,`y` = bottom-left corner of the base, `width` = base, `height` = rise to the apex
 */
export type DifferenceArea = {
  id: string;
  /** "square" is accepted for older saved puzzles and treated as a rectangle. */
  shape: ShapeKind | "square";
  label?: string;
  coordinates: { x: number; y: number; width?: number; height?: number; radius?: number };
};

export type Puzzle = {
  id: string;
  title: string;
  /** Original picture. Bundled puzzles use paths relative to `public/`; saved ones use data: URLs. */
  image1: string;
  /** Picture with the edits. Must share image1's aspect ratio. */
  image2: string;
  /** Reference size the coordinates are measured in (normally image1's natural size). */
  width: number;
  height: number;
  timeLimit: number;
  pointsPerFind: number;
  penaltyPerMiss: number;
  differences: DifferenceArea[];
  createdAt?: string;
};
