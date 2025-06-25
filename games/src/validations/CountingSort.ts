// Game types and interfaces
export type ShapeColor = "red" | "blue" | "green" | "yellow" | "purple";
export type ShapeType = "star" | "circle" | "square" | "triangle" | "heart";
export type GameMode = "counting" | "sorting" | "sequence";

export interface Shape {
  id: string;
  type: ShapeType;
  color: ShapeColor;
  value: number;
}

export interface DropZone {
  id: string;
  accepts: number | ShapeColor;
  label: string;
  items: Shape[];
}

export interface FeedbackState {
  zoneId: string;
  isCorrect: boolean;
}
