import React, { useState, useEffect, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Timer, Trophy, Keyboard } from "lucide-react";
import confetti from "canvas-confetti";
import { GameStats } from "@/validations/Typing";

const DIFFICULTY_TEXTS = {
  easy: [
    "The quick brown fox jumps over the lazy dog.",
    "Pack my box with five dozen liquor jugs.",
    "How vexingly quick daft zebras jump.",
  ],
  medium: [
    "The five boxing wizards jump quickly to pack my red box with six dozen jugs of liquid vengeance.",
    "Sphinx of black quartz, judge my vow while fixing broken mechanisms quickly.",
    "Two driven jocks help fax my big quiz while playing the exotic violin masterpiece.",
  ],
  hard: [
    "Waltz, nymph, for quick jigs vex Bud. Pack my box with five dozen liquor jugs. How vexingly quick daft zebras jump!",
    "The job requires extra pluck and zeal from every young wage earner. Quick zephyrs blow, vexing daft Jim.",
    "Six big devils from Japan quickly forgot how to waltz. My girl wove six dozen plaid jackets before she quit.",
  ],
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

const TypingGame = () => {
  const [text, setText] = useState("");
  const [userInput, setUserInput] = useState("");
  const [gameStarted, setGameStarted] = useState(false);
  const [gameFinished, setGameFinished] = useState(false);
  const [timer, setTimer] = useState(0);
  const [currentErrors, setCurrentErrors] = useState(0);
  const [stats, setStats] = useState<GameStats>({
    wpm: 0,
    accuracy: 100,
    time: 0,
    errors: 0,
  });
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">(
    "easy"
  );
  const inputRef = useRef<HTMLInputElement>(null);
  const intervalRef = useRef<NodeJS.Timeout>();
  const totalErrorsRef = useRef(0);

  const getRandomText = useCallback(() => {
    const texts = DIFFICULTY_TEXTS[difficulty];
    return texts[Math.floor(Math.random() * texts.length)];
  }, [difficulty]);

  const startGame = useCallback(() => {
    setText(getRandomText());
    setUserInput("");
    setGameStarted(false);
    setGameFinished(false);
    setTimer(0);
    setCurrentErrors(0);
    totalErrorsRef.current = 0;
    setStats({ wpm: 0, accuracy: 100, time: 0, errors: 0 });
    if (intervalRef.current) clearInterval(intervalRef.current);
  }, [getRandomText]);

  useEffect(() => {
    startGame();
  }, [difficulty, startGame]);

  useEffect(() => {
    if (gameStarted && !gameFinished) {
      intervalRef.current = setInterval(() => {
        setTimer((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [gameStarted, gameFinished]);

  const calculateFinalStats = useCallback(() => {
    const words = text.length / 5;
    const minutes = timer / 60;
    const wpm = minutes > 0 ? Math.round(words / minutes) : 0;
    const accuracy = Math.max(
      0,
      Math.round(((text.length - totalErrorsRef.current) / text.length) * 100)
    );

    return {
      wpm,
      accuracy,
      time: timer,
      errors: totalErrorsRef.current,
    };
  }, [text, timer]);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!gameStarted) setGameStarted(true);
    const input = e.target.value;
    setUserInput(input);

    // Count current errors in this attempt
    let errors = 0;
    for (let i = 0; i < input.length; i++) {
      if (input[i] !== text[i]) {
        errors++;
      }
    }
    setCurrentErrors(errors);

    // If character is wrong, increment total errors
    if (input.length > 0 && input.length <= text.length) {
      const lastCharIndex = input.length - 1;
      if (input[lastCharIndex] !== text[lastCharIndex]) {
        totalErrorsRef.current++;
      }
    }

    if (input === text) {
      setGameFinished(true);
      const finalStats = calculateFinalStats();
      setStats(finalStats);
      if (finalStats.accuracy > 90) celebrateCompletion();
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <Card className="w-full max-w-4xl mx-auto mt-8">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="flex items-center gap-2">
            <Keyboard className="w-6 h-6" />
            Typing Speed Test
          </CardTitle>
          <div className="flex items-center gap-4">
            <div className="flex gap-2">
              {["easy", "medium", "hard"].map((level) => (
                <Button
                  key={level}
                  variant={difficulty === level ? "default" : "outline"}
                  onClick={() =>
                    setDifficulty(level as "easy" | "medium" | "hard")
                  }
                  className="capitalize"
                >
                  {level}
                </Button>
              ))}
            </div>
            {gameStarted && !gameFinished && (
              <Badge variant="outline" className="ml-4">
                <Timer className="w-4 h-4 mr-1" />
                {formatTime(timer)}
              </Badge>
            )}
          </div>
        </div>
        <CardDescription>
          Type the text below as quickly and accurately as possible
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {gameFinished ? (
          <div className="text-center py-8">
            <Trophy className="w-16 h-16 mx-auto mb-4 text-yellow-500" />
            <h2 className="text-2xl font-bold mb-6">Results</h2>
            <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
              <div className="bg-secondary p-4 rounded-lg">
                <div className="text-3xl font-bold">{stats.wpm}</div>
                <div className="text-sm text-muted-foreground">
                  Words per minute
                </div>
              </div>
              <div className="bg-secondary p-4 rounded-lg">
                <div className="text-3xl font-bold">{stats.accuracy}%</div>
                <div className="text-sm text-muted-foreground">Accuracy</div>
              </div>
              <div className="bg-secondary p-4 rounded-lg">
                <div className="text-3xl font-bold">{stats.errors}</div>
                <div className="text-sm text-muted-foreground">
                  Total Errors
                </div>
              </div>
              <div className="bg-secondary p-4 rounded-lg">
                <div className="text-3xl font-bold">
                  {formatTime(stats.time)}
                </div>
                <div className="text-sm text-muted-foreground">Time</div>
              </div>
            </div>
            <Button onClick={startGame} className="mt-6">
              Try Again
            </Button>
          </div>
        ) : (
          <>
            <div className="bg-secondary p-6 rounded-lg text-lg leading-relaxed">
              {text.split("").map((char, index) => {
                let color = "text-muted-foreground";
                if (index < userInput.length) {
                  color =
                    userInput[index] === char
                      ? "text-green-500"
                      : "text-red-500";
                }
                return (
                  <span key={index} className={color}>
                    {char}
                  </span>
                );
              })}
            </div>
            <div>
              <input
                ref={inputRef}
                type="text"
                value={userInput}
                onChange={handleInput}
                className="w-full p-4 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="Start typing..."
                autoFocus
              />
            </div>
            {gameStarted && !gameFinished && (
              <div className="text-sm text-muted-foreground text-center">
                Current Errors: {currentErrors}
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default TypingGame;
