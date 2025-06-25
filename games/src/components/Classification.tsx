import React, { useState } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trophy, RefreshCcw } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Animal,
  CategorizedAnimals,
  DropResult,
  Category,
} from "@/validations/Classification";
import confetti from "canvas-confetti";

const animals = [
  { id: 1, name: "Lion", category: "Land", emoji: "🦁" },
  { id: 2, name: "Eagle", category: "Air", emoji: "🦅" },
  { id: 3, name: "Dolphin", category: "Water", emoji: "🐬" },
  { id: 4, name: "Elephant", category: "Land", emoji: "🐘" },
  { id: 5, name: "Shark", category: "Water", emoji: "🦈" },
  { id: 6, name: "Parrot", category: "Air", emoji: "🦜" },
  { id: 7, name: "Tiger", category: "Land", emoji: "🐯" },
  { id: 8, name: "Penguin", category: "Water", emoji: "🐧" },
  { id: 9, name: "Owl", category: "Air", emoji: "🦉" },
];

const categories = [
  { id: "Land", name: "Land Animals", emoji: "🌲" },
  { id: "Air", name: "Air Animals", emoji: "☁️" },
  { id: "Water", name: "Water Animals", emoji: "💧" },
];

const ClassificationGame: React.FC = () => {
  const [unclassifiedAnimals, setUnclassifiedAnimals] = useState<Animal[]>([
    ...animals,
  ]);
  const [categorizedAnimals, setCategorizedAnimals] =
    useState<CategorizedAnimals>({
      Land: [],
      Air: [],
      Water: [],
    });
  const [draggedAnimal, setDraggedAnimal] = useState<Animal | null>(null);
  const [lastDropResult, setLastDropResult] = useState<DropResult | null>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  const handleDragStart = (animal: Animal): void => {
    setDraggedAnimal(animal);
  };

  const handleDrop = (categoryId: "Land" | "Air" | "Water"): void => {
    if (!draggedAnimal) return;

    const isCorrect = draggedAnimal.category === categoryId;

    if (isCorrect) {
      setScore((prev) => prev + 1);
      setLastDropResult({ correct: true, message: "Correct! ✨" });
    } else {
      setLastDropResult({ correct: false, message: "Try again! 💫" });
    }

    setCategorizedAnimals((prev) => ({
      ...prev,
      [categoryId]: [...prev[categoryId], draggedAnimal],
    }));

    setUnclassifiedAnimals((prev) =>
      prev.filter((animal) => animal.id !== draggedAnimal.id)
    );

    if (
      unclassifiedAnimals.length === 1 &&
      isCorrect &&
      score === animals.length - 1
    ) {
      celebrateCompletion();
    }

    if (unclassifiedAnimals.length === 1) {
      setGameOver(true);
    }

    setDraggedAnimal(null);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>): void => {
    e.preventDefault();
  };

  const resetGame = () => {
    setUnclassifiedAnimals([...animals]);
    setCategorizedAnimals({ Land: [], Air: [], Water: [] });
    setScore(0);
    setGameOver(false);
    setLastDropResult(null);
  };

  const celebrateCompletion = () => {
    const end = Date.now() + 3000;
    const colors = [
      "#ff0000",
      "#00ff00",
      "#0000ff",
      "#ffff00",
      "#ff00ff",
      "#00ffff",
    ];

    const runAnimation = () => {
      const particleCount = 3;
      const spread = 60;

      // Left side
      confetti({
        particleCount,
        angle: 60,
        spread,
        origin: { x: 0, y: 0.6 },
        colors: colors,
      });

      // Right side
      confetti({
        particleCount,
        angle: 120,
        spread,
        origin: { x: 1, y: 0.6 },
        colors: colors,
      });

      // Middle
      confetti({
        particleCount,
        angle: 90,
        spread,
        origin: { x: 0.5, y: 0.7 },
        colors: colors,
        startVelocity: 45,
      });

      if (Date.now() < end) {
        requestAnimationFrame(runAnimation);
      }
    };

    runAnimation();
  };

  if (gameOver) {
    const totalScore = (score / animals.length) * 100;
    const isPerfectScore = score === animals.length;
    return (
      <Card className="w-full max-w-3xl mx-auto mt-8">
        <CardHeader>
          <CardTitle className="text-center">
            <Trophy className="w-16 h-16 mx-auto mb-4 text-yellow-500" />
            {isPerfectScore ? "Perfect Score! 🎉" : "Game Complete!"}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center">
          <p className="text-2xl mb-4">Your Score: {Math.round(totalScore)}%</p>
          <p className="mb-4">
            You correctly classified {score} out of {animals.length} animals!
            {isPerfectScore && " Fantastic job! 🌟"}
          </p>
          <Button onClick={resetGame} className="mt-4">
            <RefreshCcw className="mr-2 h-4 w-4" /> Play Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="p-4">
      <Card className="w-full max-w-3xl mx-auto">
        <CardHeader>
          <CardTitle>Sort the Animals!</CardTitle>
          <p className="text-sm text-gray-500">
            Drag and drop animals into their correct habitats
          </p>
        </CardHeader>
        <CardContent>
          {lastDropResult && (
            <Alert
              className={`mb-4 ${
                lastDropResult.correct ? "bg-green-100" : "bg-red-100"
              }`}
            >
              <AlertDescription>{lastDropResult.message}</AlertDescription>
            </Alert>
          )}

          {/* Unclassified Animals */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold mb-2">Animals to Sort:</h3>
            <div className="flex flex-wrap gap-2">
              {unclassifiedAnimals.map((animal) => (
                <div
                  key={animal.id}
                  draggable
                  onDragStart={() => handleDragStart(animal)}
                  className="p-2 bg-white border rounded-lg cursor-move hover:bg-gray-50 transition-colors"
                >
                  <span className="text-2xl mr-2">{animal.emoji}</span>
                  <span>{animal.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Categories */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {categories.map((category) => (
              <div
                key={category.id}
                onDragOver={handleDragOver}
                onDrop={() => handleDrop(category.id)}
                className="p-4 border-2 border-dashed rounded-lg min-h-40"
              >
                <div className="text-center mb-2">
                  <span className="text-2xl">{category.emoji}</span>
                  <h3 className="font-semibold">{category.name}</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {categorizedAnimals[category.id].map((animal) => (
                    <div
                      key={animal.id}
                      className="p-2 bg-white border rounded-lg"
                    >
                      <span className="text-2xl mr-2">{animal.emoji}</span>
                      <span>{animal.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
        <CardFooter>
          <div className="w-full flex justify-between items-center">
            <div>
              Score: {score}/{animals.length}
            </div>
            <Button variant="outline" onClick={resetGame}>
              <RefreshCcw className="mr-2 h-4 w-4" /> Reset Game
            </Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
};

export default ClassificationGame;
