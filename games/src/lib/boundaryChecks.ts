type Point = { x: number; y: number };
import { Difference } from "@/validations/Difference";

export const checkWithinBounds = (
  x: number,
  y: number,
  difference: Difference
): boolean => {
  const { coordinates, shape } = difference;

  switch (shape) {
    case "square":
    case "rectangle":
      return checkRectangle(x, y, coordinates);
    case "circle":
      return checkCircle(x, y, coordinates);
    case "triangle":
      return checkTriangle(x, y, coordinates);
    default:
      return false;
  }
};

const checkRectangle = (
  x: number,
  y: number,
  coordinates: Difference["coordinates"]
): boolean => {
  return (
    x >= coordinates.x &&
    x <= coordinates.x + (coordinates.width || 0) &&
    y >= coordinates.y &&
    y <= coordinates.y + (coordinates.height || 0)
  );
};

const checkCircle = (
  x: number,
  y: number,
  coordinates: Difference["coordinates"]
): boolean => {
  const centerX = coordinates.x;
  const centerY = coordinates.y;
  const radius = coordinates.radius || 0;

  const distance = Math.sqrt(
    Math.pow(x - centerX, 2) + Math.pow(y - centerY, 2)
  );

  return distance <= radius;
};

const checkTriangle = (
  x: number,
  y: number,
  coordinates: Difference["coordinates"]
): boolean => {
  // For triangles, we store three points in the coordinates
  const points: Point[] = [
    { x: coordinates.x, y: coordinates.y }, // point1
    { x: coordinates.x + (coordinates.width || 0), y: coordinates.y }, // point2
    {
      x: coordinates.x + (coordinates.width || 0) / 2,
      y: coordinates.y - (coordinates.height || 0),
    }, // point3
  ];

  return isPointInTriangle({ x, y }, points[0], points[1], points[2]);
};

// Helper function to check if point is inside triangle
const isPointInTriangle = (
  point: Point,
  p1: Point,
  p2: Point,
  p3: Point
): boolean => {
  const area = getTriangleArea(p1, p2, p3);
  const area1 = getTriangleArea(point, p2, p3);
  const area2 = getTriangleArea(p1, point, p3);
  const area3 = getTriangleArea(p1, p2, point);

  // Point is inside if sum of areas of three triangles formed by the point
  // and two vertices equals the area of the original triangle
  return Math.abs(area - (area1 + area2 + area3)) < 0.1; // Using small epsilon for floating point comparison
};

const getTriangleArea = (p1: Point, p2: Point, p3: Point): number => {
  return Math.abs(
    (p1.x * (p2.y - p3.y) + p2.x * (p3.y - p1.y) + p3.x * (p1.y - p2.y)) / 2
  );
};
