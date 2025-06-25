import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Timer, Trophy, RotateCw } from "lucide-react";
import confetti from "canvas-confetti";
import { CardType } from "@/validations/Memory";

const EMOJIS = [
  "🐶",
  "🐱",
  "🐼",
  "🐨",
  "🦊",
  "🦁",
  "🐯",
  "🐮",
  "🐶",
  "🐱",
  "🐼",
  "🐨",
  "🦊",
  "🦁",
  "🐯",
  "🐮",
];

const createBoard = () => {
  const cards = [...EMOJIS]
    .map((emoji, index) => ({
      id: index,
      emoji,
      isFlipped: false,
      isMatched: false,
    }))
    .sort(() => Math.random() - 0.5);

  return cards;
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

  (function frame() {
    confetti({
      particleCount: 3,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors: colors,
    });

    confetti({
      particleCount: 3,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors: colors,
    });

    if (Date.now() < end) {
      requestAnimationFrame(frame);
    }
  })();
};

const MemoryGame = () => {
  const [cards, setCards] = useState<CardType[]>(createBoard());
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [timer, setTimer] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && !gameOver) {
      interval = setInterval(() => {
        setTimer((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, gameOver]);

  useEffect(() => {
    if (cards.every((card) => card.isMatched)) {
      setGameOver(true);
      setIsPlaying(false);
      celebrateCompletion();
    }
  }, [cards]);

  const handleCardClick = (clickedCardId: number) => {
    if (!isPlaying) setIsPlaying(true);

    if (flippedCards.length === 2) return;

    if (cards[clickedCardId].isMatched || cards[clickedCardId].isFlipped)
      return;

    const newCards = [...cards];
    newCards[clickedCardId].isFlipped = true;
    setCards(newCards);

    setFlippedCards((prev) => [...prev, clickedCardId]);

    if (flippedCards.length === 1) {
      setMoves((prev) => prev + 1);

      // Check if cards match
      const firstCard = cards[flippedCards[0]];
      const secondCard = cards[clickedCardId];

      if (firstCard.emoji === secondCard.emoji) {
        newCards[flippedCards[0]].isMatched = true;
        newCards[clickedCardId].isMatched = true;
        setCards(newCards);
        setFlippedCards([]);
      } else {
        setTimeout(() => {
          newCards[flippedCards[0]].isFlipped = false;
          newCards[clickedCardId].isFlipped = false;
          setCards(newCards);
          setFlippedCards([]);
        }, 1000);
      }
    }
  };

  const resetGame = () => {
    setCards(createBoard());
    setFlippedCards([]);
    setMoves(0);
    setTimer(0);
    setGameOver(false);
    setIsPlaying(false);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <Card className="w-full max-w-4xl mx-auto mt-8">
      <CardHeader>
        <div className="flex justify-between items-center mb-4">
          <CardTitle>Memory Game</CardTitle>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Timer className="w-4 h-4" />
              <span>{formatTime(timer)}</span>
            </div>
            <div>Moves: {moves}</div>
            <Button variant="outline" size="icon" onClick={resetGame}>
              <RotateCw className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {gameOver ? (
          <div className="text-center py-8">
            <Trophy className="w-16 h-16 mx-auto mb-4 text-yellow-500" />
            <h2 className="text-2xl font-bold mb-2">Congratulations!</h2>
            <p className="mb-4">
              You completed the game in {formatTime(timer)} with {moves} moves!
            </p>
            <Button onClick={resetGame}>Play Again</Button>
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-4">
            {cards.map((card, index) => (
              <Button
                key={card.id}
                onClick={() => handleCardClick(index)}
                className={`h-24 text-4xl transition-all duration-300 ${
                  card.isFlipped || card.isMatched
                    ? "bg-white text-black"
                    : "bg-blue-500"
                }`}
                variant="outline"
              >
                {card.isFlipped || card.isMatched ? card.emoji : ""}
              </Button>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default MemoryGame;
