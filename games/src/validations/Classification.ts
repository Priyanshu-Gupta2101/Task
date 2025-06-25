export interface Animal {
  id: number;
  name: string;
  category: "Land" | "Air" | "Water";
  emoji: string;
}

export interface Category {
  id: "Land" | "Air" | "Water";
  name: string;
  emoji: string;
}

export interface CategorizedAnimals {
  Land: Animal[];
  Air: Animal[];
  Water: Animal[];
}

export interface DropResult {
  correct: boolean;
  message: string;
}
