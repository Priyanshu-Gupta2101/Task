"use client";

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
import {
  Star,
  Circle,
  Square,
  Triangle,
  Heart,
  Crown,
  Award,
  Smile,
  CheckCircle2,
  XCircle,
} from "lucide-react";

import {
  ShapeColor,
  ShapeType,
  GameMode,
  Shape,
  DropZone,
  FeedbackState,
} from "@/validations/CountingSort";

const COLORS: Record<ShapeColor, string> = {
  red: "text-red-500",
  blue: "text-blue-500",
  green: "text-green-500",
  yellow: "text-yellow-500",
  purple: "text-purple-500",
};

const SHAPES: Record<ShapeType, React.ElementType> = {
  star: Star,
  circle: Circle,
  square: Square,
  triangle: Triangle,
  heart: Heart,
};

export default function CountingSortingGame() {
  const [gameMode, setGameMode] = useState<GameMode>("counting");
  const [score, setScore] = useState(0);
  const [items, setItems] = useState<Shape[]>([]);
  const [dropZones, setDropZones] = useState<DropZone[]>([]);
  const [draggingItem, setDraggingItem] = useState<Shape | null>(null);
  const [activeDropZone, setActiveDropZone] = useState<string | null>(null);
  const [gameComplete, setGameComplete] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  const generateShapes = (count: number): Shape[] => {
    const shapes: Shape[] = [];
    const colors: ShapeColor[] = ["red", "blue", "green", "yellow", "purple"];
    const types: ShapeType[] = [
      "star",
      "circle",
      "square",
      "triangle",
      "heart",
    ];

    for (let i = 0; i < count; i++) {
      shapes.push({
        id: `shape-${i}`,
        type: types[Math.floor(Math.random() * types.length)],
        color: colors[Math.floor(Math.random() * colors.length)],
        value: Math.floor(Math.random() * 9) + 1,
      });
    }
    return shapes;
  };

  const generateDropZones = (mode: GameMode): DropZone[] => {
    switch (mode) {
      case "counting":
        return [1, 2, 3].map((num) => ({
          id: `zone-${num}`,
          accepts: num,
          label: `Group of ${num}`,
          items: [],
        }));
      case "sorting":
        return ["red", "blue", "green"].map((color) => ({
          id: `zone-${color}`,
          accepts: color as ShapeColor,
          label: `${color.charAt(0).toUpperCase() + color.slice(1)} Shapes`,
          items: [],
        }));
      case "sequence":
        return [1, 2, 3, 4, 5].map((num) => ({
          id: `zone-${num}`,
          accepts: num,
          label: String(num),
          items: [],
        }));
      default:
        return [];
    }
  };

  useEffect(() => {
    const shapes = generateShapes(9);
    const zones = generateDropZones(gameMode);
    setItems(shapes);
    setDropZones(zones);
    setScore(0);
    setGameComplete(false);
  }, [gameMode]);

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, item: Shape) => {
    setDraggingItem(item);
    e.dataTransfer.setData("text/plain", item.id);
    e.dataTransfer.effectAllowed = "move";

    if (e.currentTarget instanceof HTMLElement) {
      setTimeout(() => {
        e.currentTarget.style.opacity = "0.4";
      }, 0);
    }
  };

  const handleDragOver = (
    e: React.DragEvent<HTMLDivElement>,
    zoneId: string
  ) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setActiveDropZone(zoneId);
  };

  const handleDragLeave = () => {
    setActiveDropZone(null);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, zoneId: string) => {
    e.preventDefault();
    setActiveDropZone(null);

    const itemId = e.dataTransfer.getData("text/plain");
    const droppedItem = items.find((item) => item.id === itemId);
    const zone = dropZones.find((z) => z.id === zoneId);

    if (!droppedItem || !zone) return;

    let isCorrect = false;

    if (gameMode === "sorting") {
      isCorrect = droppedItem.color === zone.accepts;
    } else {
      isCorrect = droppedItem.value === zone.accepts;
    }

    setFeedback({ zoneId, isCorrect });

    if (isCorrect) {
      setScore((prev) => prev + 1);
      setItems((prev) => prev.filter((i) => i.id !== droppedItem.id));
      setDropZones((prev) =>
        prev.map((z) =>
          z.id === zoneId ? { ...z, items: [...z.items, droppedItem] } : z
        )
      );

      if (items.length === 1) {
        setGameComplete(true);
      }
    }

    setDraggingItem(null);

    setTimeout(() => {
      setFeedback(null);
    }, 1500);
  };

  const handleDragEnd = (e: React.DragEvent<HTMLDivElement>) => {
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.style.opacity = "1";
    }
    setDraggingItem(null);
    setActiveDropZone(null);
  };

  const ShapeComponent: React.FC<{ shape: Shape }> = ({ shape }) => {
    const ShapeIcon = SHAPES[shape.type];
    return (
      <div
        draggable
        onDragStart={(e) => handleDragStart(e, shape)}
        onDragEnd={handleDragEnd}
        className={`
          cursor-move select-none inline-flex items-center justify-center
          w-16 h-16 m-2 rounded-lg border-2 border-gray-200
          ${COLORS[shape.color]}
          hover:scale-110 transition-transform
        `}
        role="button"
        aria-label={`${shape.color} ${shape.type} with value ${shape.value}`}
      >
        <div className="relative">
          <ShapeIcon className="w-8 h-8" />
          {gameMode !== "sorting" && (
            <span className="absolute -bottom-4 left-1/2 -translate-x-1/2 font-bold">
              {shape.value}
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="p-6 max-w-4xl mx-auto mt-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Crown className="w-8 h-8 text-yellow-500" />
          <h1 className="text-2xl font-bold">Learning Games</h1>
        </div>

        <div className="flex items-center gap-4">
          <Select
            value={gameMode}
            onValueChange={(value: GameMode) => setGameMode(value)}
          >
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Select game" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="counting">Counting</SelectItem>
              <SelectItem value="sorting">Color Sorting</SelectItem>
              <SelectItem value="sequence">Number Sequence</SelectItem>
            </SelectContent>
          </Select>

          <div className="flex items-center gap-2">
            <Award className="w-6 h-6 text-purple-500" />
            <span className="text-lg font-bold">{score}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8">
        <Card className="p-4">
          <CardContent className="flex flex-wrap justify-center items-center min-h-32">
            {items.map((shape) => (
              <ShapeComponent key={shape.id} shape={shape} />
            ))}
          </CardContent>
        </Card>

        <div className="grid grid-cols-3 gap-4">
          {dropZones.map((zone) => (
            <div
              key={zone.id}
              onDragOver={(e) => handleDragOver(e, zone.id)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, zone.id)}
              className={`
                relative border-2 border-dashed rounded-lg
                p-4 min-h-32 flex flex-col items-center justify-center
                transition-colors
                ${
                  activeDropZone === zone.id
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-300"
                }
              `}
              role="region"
              aria-label={zone.label}
            >
              <span className="text-center text-gray-500 font-medium mb-2">
                {zone.label}
              </span>
              <div className="flex flex-wrap justify-center items-center">
                {zone.items.map((item) => (
                  <ShapeComponent key={item.id} shape={item} />
                ))}
              </div>
              {feedback && feedback.zoneId === zone.id && (
                <div
                  className={`absolute inset-0 flex items-center justify-center bg-opacity-75 ${
                    feedback.isCorrect ? "bg-green-100" : "bg-red-100"
                  }`}
                >
                  {feedback.isCorrect ? (
                    <CheckCircle2 className="w-16 h-16 text-green-500" />
                  ) : (
                    <XCircle className="w-16 h-16 text-red-500" />
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {gameComplete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <Card className="p-8 text-center">
            <CardContent className="space-y-4">
              <Smile className="w-16 h-16 text-yellow-500 mx-auto" />
              <h2 className="text-2xl font-bold">Great Job!</h2>
              <p>You completed the game with a score of {score}!</p>
              <Button
                onClick={() => {
                  const shapes = generateShapes(9);
                  const zones = generateDropZones(gameMode);
                  setItems(shapes);
                  setDropZones(zones);
                  setScore(0);
                  setGameComplete(false);
                }}
              >
                Play Again
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
