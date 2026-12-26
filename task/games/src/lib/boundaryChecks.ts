import type { DifferenceArea } from "@/games/spot-difference/types";

type Point = { x: number; y: number };

/**
 * Is (x, y) inside the difference's shape?
 * `tolerance` grows every shape by that many reference pixels, which keeps small
 * targets fair for fingertips and scaled-down images.
 */
export const checkWithinBounds = (x: number, y: number, difference: DifferenceArea, tolerance = 0): boolean => {
  const { coordinates, shape } = difference;
  switch (shape) {
    case "square":
    case "rectangle":
      return checkRectangle(x, y, coordinates, tolerance);
    case "circle":
      return checkCircle(x, y, coordinates, tolerance);
    case "triangle":
      return checkTriangle(x, y, coordinates, tolerance);
    default:
      return false;
  }
};

const checkRectangle = (x: number, y: number, c: DifferenceArea["coordinates"], tol: number): boolean =>
  x >= c.x - tol && x <= c.x + (c.width ?? 0) + tol && y >= c.y - tol && y <= c.y + (c.height ?? 0) + tol;

const checkCircle = (x: number, y: number, c: DifferenceArea["coordinates"], tol: number): boolean =>
  Math.hypot(x - c.x, y - c.y) <= (c.radius ?? 0) + tol;

export const trianglePoints = (c: DifferenceArea["coordinates"]): [Point, Point, Point] => [
  { x: c.x, y: c.y },
  { x: c.x + (c.width ?? 0), y: c.y },
  { x: c.x + (c.width ?? 0) / 2, y: c.y - (c.height ?? 0) },
];

const checkTriangle = (x: number, y: number, c: DifferenceArea["coordinates"], tol: number): boolean => {
  const [a, b, apex] = trianglePoints(c);
  if (isPointInTriangle({ x, y }, a, b, apex)) return true;
  if (tol <= 0) return false;
  // Within `tol` of any edge also counts.
  return (
    distanceToSegment({ x, y }, a, b) <= tol ||
    distanceToSegment({ x, y }, b, apex) <= tol ||
    distanceToSegment({ x, y }, apex, a) <= tol
  );
};

// Point is inside if the three sub-triangles' areas add up to the whole triangle's area.
const isPointInTriangle = (p: Point, p1: Point, p2: Point, p3: Point): boolean => {
  const area = getTriangleArea(p1, p2, p3);
  const sum = getTriangleArea(p, p2, p3) + getTriangleArea(p1, p, p3) + getTriangleArea(p1, p2, p);
  return Math.abs(area - sum) < 0.5;
};

const getTriangleArea = (p1: Point, p2: Point, p3: Point): number =>
  Math.abs((p1.x * (p2.y - p3.y) + p2.x * (p3.y - p1.y) + p3.x * (p1.y - p2.y)) / 2);

const distanceToSegment = (p: Point, a: Point, b: Point): number => {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
};

/** Centre of a shape, used to place markers and hints. */
export const shapeCenter = (d: DifferenceArea): Point => {
  const c = d.coordinates;
  switch (d.shape) {
    case "circle":
      return { x: c.x, y: c.y };
    case "triangle":
      return { x: c.x + (c.width ?? 0) / 2, y: c.y - (c.height ?? 0) / 3 };
    default:
      return { x: c.x + (c.width ?? 0) / 2, y: c.y + (c.height ?? 0) / 2 };
  }
};
