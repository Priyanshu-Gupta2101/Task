export interface Flashcard {
  id: number;
  question: string;
  answer: string;
}

export interface Topic {
  name: string;
  icon: string;
}

export type TopicKey = "math" | "language" | "science";

export interface FlashcardSets {
  [key: string]: Flashcard[];
}
