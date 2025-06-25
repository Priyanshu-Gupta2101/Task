import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import {
  RefreshCcw,
  ArrowLeftCircle,
  ArrowRightCircle,
  Shuffle,
  Brain,
} from "lucide-react";

import {
  FlashcardSets,
  Topic,
  TopicKey,
  Flashcard,
} from "@/validations/FlaskCard";

const flashcardSets: FlashcardSets = {
  math: [
    { id: 1, question: "7 × 8", answer: "56" },
    { id: 2, question: "12 + 15", answer: "27" },
    { id: 3, question: "25 ÷ 5", answer: "5" },
    { id: 4, question: "9²", answer: "81" },
    { id: 5, question: "√16", answer: "4" },
    { id: 6, question: "3 × 9", answer: "27" },
    { id: 7, question: "48 ÷ 6", answer: "8" },
    { id: 8, question: "15 - 7", answer: "8" },
  ],
  language: [
    { id: 1, question: "Bonjour", answer: "Hello" },
    { id: 2, question: "Chat", answer: "Cat" },
    { id: 3, question: "Maison", answer: "House" },
    { id: 4, question: "École", answer: "School" },
    { id: 5, question: "Livre", answer: "Book" },
    { id: 6, question: "Jardin", answer: "Garden" },
    { id: 7, question: "Soleil", answer: "Sun" },
    { id: 8, question: "Lune", answer: "Moon" },
  ],
  science: [
    { id: 1, question: "H", answer: "Hydrogen\nAtomic Number: 1" },
    { id: 2, question: "O", answer: "Oxygen\nAtomic Number: 8" },
    { id: 3, question: "Fe", answer: "Iron\nAtomic Number: 26" },
    { id: 4, question: "Au", answer: "Gold\nAtomic Number: 79" },
    { id: 5, question: "Na", answer: "Sodium\nAtomic Number: 11" },
    { id: 6, question: "Cl", answer: "Chlorine\nAtomic Number: 17" },
    { id: 7, question: "He", answer: "Helium\nAtomic Number: 2" },
    { id: 8, question: "C", answer: "Carbon\nAtomic Number: 6" },
  ],
};

const topics: Record<TopicKey, Topic> = {
  math: { name: "Math", icon: "🔢" },
  language: { name: "French", icon: "🇫🇷" },
  science: { name: "Periodic Table", icon: "⚗️" },
};

export default function FlashcardGame() {
  const [selectedTopic, setSelectedTopic] = useState<TopicKey>("math");
  const [currentCardIndex, setCurrentCardIndex] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [cards, setCards] = useState<Flashcard[]>(flashcardSets[selectedTopic]);
  const [cardsStudied, setCardsStudied] = useState<number>(0);
  const [isShuffled, setIsShuffled] = useState<boolean>(false);

  useEffect(() => {
    setCards(flashcardSets[selectedTopic]);
    setCurrentCardIndex(0);
    setIsFlipped(false);
    setCardsStudied(0);
    setIsShuffled(false);
  }, [selectedTopic]);

  const handleNextCard = (): void => {
    if (currentCardIndex < cards.length - 1) {
      setCurrentCardIndex((prev) => prev + 1);
      setIsFlipped(false);
      setCardsStudied((prev) => prev + 1);
    }
  };

  const handlePreviousCard = (): void => {
    if (currentCardIndex > 0) {
      setCurrentCardIndex((prev) => prev - 1);
      setIsFlipped(false);
    }
  };

  const shuffleCards = (): void => {
    const shuffled = [...cards].sort(() => Math.random() - 0.5);
    setCards(shuffled);
    setCurrentCardIndex(0);
    setIsFlipped(false);
    setIsShuffled(true);
  };

  const resetDeck = (): void => {
    setCards(flashcardSets[selectedTopic]);
    setCurrentCardIndex(0);
    setIsFlipped(false);
    setCardsStudied(0);
    setIsShuffled(false);
  };

  const handleTopicChange = (topic: TopicKey): void => {
    setSelectedTopic(topic);
  };

  const progress = ((cardsStudied + 1) / cards.length) * 100;

  return (
    <div className="p-4 max-w-3xl mx-auto mt-8">
      <div className="mb-8 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="w-6 h-6" />
            <h2 className="text-2xl font-bold">Flashcards</h2>
          </div>
          <Select value={selectedTopic} onValueChange={handleTopicChange}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Select Topic" />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(topics).map(([key, topic]) => (
                <SelectItem key={key} value={key}>
                  <span className="flex items-center gap-2">
                    {topic.icon} {topic.name}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Progress value={progress} className="w-full" />

        <div className="flex justify-between text-sm text-muted-foreground">
          <span>
            Card {currentCardIndex + 1} of {cards.length}
          </span>
          <span>Studied: {cardsStudied}</span>
        </div>
      </div>

      <div className="relative w-full h-[300px] [perspective:1000px]">
        <div
          className={`relative w-full h-full transition-all duration-500 [transform-style:preserve-3d] ${
            isFlipped ? "[transform:rotateY(180deg)]" : ""
          }`}
          onClick={() => setIsFlipped(!isFlipped)}
        >
          <Card className="absolute w-full h-full [backface-visibility:hidden] cursor-pointer">
            <CardContent className="flex items-center justify-center h-full p-6">
              <div className="text-3xl font-bold">
                {cards[currentCardIndex].question}
              </div>
            </CardContent>
          </Card>

          <Card className="absolute w-full h-full [backface-visibility:hidden] cursor-pointer [transform:rotateY(180deg)] bg-secondary">
            <CardContent className="flex items-center justify-center h-full p-6">
              <div className="text-3xl font-bold text-secondary-foreground">
                {cards[currentCardIndex].answer}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="mt-8 flex justify-between items-center">
        <Button
          variant="outline"
          onClick={handlePreviousCard}
          disabled={currentCardIndex === 0}
        >
          <ArrowLeftCircle className="w-4 h-4 mr-2" />
          Previous
        </Button>

        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={shuffleCards}
            className={isShuffled ? "bg-secondary" : ""}
          >
            <Shuffle className="w-4 h-4 mr-2" />
            Shuffle
          </Button>

          <Button variant="outline" onClick={resetDeck}>
            <RefreshCcw className="w-4 h-4 mr-2" />
            Reset
          </Button>
        </div>

        <Button
          variant="outline"
          onClick={handleNextCard}
          disabled={currentCardIndex === cards.length - 1}
        >
          Next
          <ArrowRightCircle className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
}
