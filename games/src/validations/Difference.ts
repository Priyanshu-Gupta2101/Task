export type Difference = {
  id: string;
  shape: "square" | "rectangle" | "circle" | "triangle";
  coordinates: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
};

export type Selection = Difference & {
  points: Array<{ x: number; y: number }>;
  clippedImage: string;
};

export type GameData = {
  id: string;
  image1: string;
  image2: string;
  differences: Difference[];
  timeLimit: number;
  pointsPerFind: number;
  penaltyPerMiss: number;
  createdAt: string;
};
