import React, { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, Timer, Trophy } from "lucide-react";

interface Coordinates {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Difference {
  id: string;
  shape: string;
  coordinates: Coordinates;
}

interface GameData {
  id: string;
  image1: string;
  image2: string;
  differences: Difference[];
  timeLimit: number;
  pointsPerFind: number;
  penaltyPerMiss: number;
}

const DifferenceGame = ({ gameId }: { gameId: string }) => {
  const [game, setGame] = useState<GameData | null>(null);
  const [foundDifferences, setFoundDifferences] = useState<Set<string>>(
    new Set()
  );
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [gameStatus, setGameStatus] = useState<
    "loading" | "playing" | "won" | "lost"
  >("loading");

  // Load game data
  useEffect(() => {
    const gamesJSON = localStorage.getItem("spotDifferenceGames");
    if (gamesJSON) {
      const games: GameData[] = JSON.parse(gamesJSON);
      const currentGame = games.find((g) => g.id === gameId);
      if (currentGame) {
        setGame(currentGame);
        setTimeLeft(currentGame.timeLimit);
        setGameStatus("playing");
      }
    }
  }, [gameId]);

  // Timer logic
  useEffect(() => {
    if (gameStatus !== "playing" || !timeLeft) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setGameStatus("lost");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameStatus, timeLeft]);

  // Check if click is within any difference area
  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLImageElement>) => {
      if (!game || gameStatus !== "playing") return;

      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const scaleX = e.currentTarget.naturalWidth / rect.width;
      const scaleY = e.currentTarget.naturalHeight / rect.height;

      const clickX = x * scaleX;
      const clickY = y * scaleY;

      let found = false;

      for (const diff of game.differences) {
        if (foundDifferences.has(diff.id)) continue;

        if (
          clickX >= diff.coordinates.x &&
          clickX <= diff.coordinates.x + diff.coordinates.width &&
          clickY >= diff.coordinates.y &&
          clickY <= diff.coordinates.y + diff.coordinates.height
        ) {
          setFoundDifferences((prev) => new Set([...prev, diff.id]));
          setScore((prev) => prev + game.pointsPerFind);
          found = true;
          break;
        }
      }

      if (!found) {
        setScore((prev) => Math.max(0, prev - game.penaltyPerMiss));
      }

      // Check win condition
      if (foundDifferences.size + (found ? 1 : 0) === game.differences.length) {
        setGameStatus("won");
      }
    },
    [game, gameStatus, foundDifferences]
  );

  if (!game) {
    return <div>Loading game...</div>;
  }

  return (
    <Card className="w-full max-w-6xl mx-auto">
      <CardHeader>
        <CardTitle className="flex justify-between items-center">
          <span>Spot the Difference!</span>
          <div className="flex gap-4 items-center">
            <span className="flex items-center gap-2">
              <Timer className="w-5 h-5" />
              {timeLeft}s
            </span>
            <span className="flex items-center gap-2">
              <Trophy className="w-5 h-5" />
              {score}
            </span>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          <div className="relative">
            <img
              src={game.image1}
              alt="Image 1"
              className="w-full cursor-crosshair"
              onClick={handleClick}
            />
          </div>
          <div className="relative">
            <img src={game.image2} alt="Image 2" className="w-full" />
          </div>
        </div>

        {gameStatus === "won" && (
          <div className="mt-4 p-4 bg-green-100 rounded-lg text-green-800 flex items-center gap-2">
            <Trophy className="w-5 h-5" />
            Congratulations! You found all differences! Final score: {score}
          </div>
        )}

        {gameStatus === "lost" && (
          <div className="mt-4 p-4 bg-red-100 rounded-lg text-red-800 flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            Time's up! You found {foundDifferences.size} out of{" "}
            {game.differences.length} differences. Final score: {score}
          </div>
        )}

        <div className="mt-4">
          <p className="text-sm text-gray-600">
            Found: {foundDifferences.size}/{game.differences.length} differences
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default DifferenceGame;
