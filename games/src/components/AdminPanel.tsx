import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import ReactLassoSelect, { getCanvas } from "react-lasso-select";

interface Selection {
  id: string;
  points: Array<{ x: number; y: number }>;
  shape: "square" | "rectangle" | "circle" | "triangle";
  clippedImage: string;
  coordinates: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

interface GameData {
  id: string;
  image1: string;
  image2: string;
  differences: Omit<Selection, "clippedImage" | "points">[];
  timeLimit: number;
  pointsPerFind: number;
  penaltyPerMiss: number;
  createdAt: string;
}

const AdminPanel = () => {
  const [image1, setImage1] = useState<string>("");
  const [image2, setImage2] = useState<string>("");
  const [selectedShape, setSelectedShape] =
    useState<Selection["shape"]>("rectangle");
  const [selections, setSelections] = useState<Selection[]>([]);
  const [currentPoints, setCurrentPoints] = useState<
    Array<{ x: number; y: number }>
  >([]);
  const [timeLimit, setTimeLimit] = useState(300);
  const [pointsPerFind, setPointsPerFind] = useState(100);
  const [penaltyPerMiss, setPenaltyPerMiss] = useState(25);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleImageUpload = (
    event: React.ChangeEvent<HTMLInputElement>,
    imageNum: number
  ) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (imageNum === 1) {
          setImage1(reader.result as string);
        } else {
          setImage2(reader.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSelectionComplete = (points: Array<{ x: number; y: number }>) => {
    if (!points.length) return;

    getCanvas(
      image1,
      points,
      (err: Error | null, canvas: HTMLCanvasElement) => {
        if (!err && canvas) {
          // Calculate bounding box coordinates
          const xCoords = points.map((p) => p.x);
          const yCoords = points.map((p) => p.y);
          const minX = Math.min(...xCoords);
          const minY = Math.min(...yCoords);
          const width = Math.max(...xCoords) - minX;
          const height = Math.max(...yCoords) - minY;

          const newSelection: Selection = {
            id: crypto.randomUUID(),
            points,
            shape: selectedShape,
            clippedImage: canvas.toDataURL(),
            coordinates: {
              x: minX,
              y: minY,
              width,
              height,
            },
          };
          setSelections([...selections, newSelection]);
          setCurrentPoints([]);
        }
      }
    );
  };

  const removeSelection = (id: string) => {
    setSelections(selections.filter((selection) => selection.id !== id));
  };

  const saveGame = () => {
    setIsProcessing(true);
    try {
      const gameData: GameData = {
        id: crypto.randomUUID(),
        image1,
        image2,
        differences: selections.map(({ id, shape, coordinates }) => ({
          id,
          shape,
          coordinates,
        })),
        timeLimit,
        pointsPerFind,
        penaltyPerMiss,
        createdAt: new Date().toISOString(),
      };

      // Get existing games from localStorage
      const existingGamesJSON = localStorage.getItem("spotDifferenceGames");
      const existingGames: GameData[] = existingGamesJSON
        ? JSON.parse(existingGamesJSON)
        : [];

      // Add new game
      const updatedGames = [...existingGames, gameData];

      // Save back to localStorage
      localStorage.setItem("spotDifferenceGames", JSON.stringify(updatedGames));

      alert("Game saved successfully!");

      // Optional: Clear form
      setImage1("");
      setImage2("");
      setSelections([]);
      setTimeLimit(300);
      setPointsPerFind(100);
      setPenaltyPerMiss(25);
    } catch (error) {
      console.error("Error saving game:", error);
      alert("Failed to save game. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>Admin Panel - Create New Game</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Input
              type="file"
              accept="image/*"
              onChange={(e) => handleImageUpload(e, 1)}
              className="mb-2"
            />
            {image1 && (
              <div className="relative">
                <ReactLassoSelect
                  value={currentPoints}
                  src={image1}
                  onChange={setCurrentPoints}
                  onComplete={handleSelectionComplete}
                  className="w-full"
                />
              </div>
            )}
          </div>
          <div>
            <Input
              type="file"
              accept="image/*"
              onChange={(e) => handleImageUpload(e, 2)}
              className="mb-2"
            />
            {image2 && (
              <img src={image2} alt="Second image" className="w-full" />
            )}
          </div>
        </div>

        <Select value={selectedShape} onValueChange={setSelectedShape}>
          <SelectTrigger>
            <SelectValue placeholder="Select shape" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="square">Square</SelectItem>
            <SelectItem value="rectangle">Rectangle</SelectItem>
            <SelectItem value="circle">Circle</SelectItem>
            <SelectItem value="triangle">Triangle</SelectItem>
          </SelectContent>
        </Select>

        <div className="space-y-4">
          <Input
            type="number"
            value={timeLimit}
            onChange={(e) => setTimeLimit(Number(e.target.value))}
            placeholder="Time limit (seconds)"
          />
          <Input
            type="number"
            value={pointsPerFind}
            onChange={(e) => setPointsPerFind(Number(e.target.value))}
            placeholder="Points per find"
          />
          <Input
            type="number"
            value={penaltyPerMiss}
            onChange={(e) => setPenaltyPerMiss(Number(e.target.value))}
            placeholder="Penalty per miss"
          />
        </div>

        {selections.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">Selected Areas</h3>
            <div className="grid grid-cols-3 gap-2">
              {selections.map((selection) => (
                <div key={selection.id} className="relative">
                  <img
                    src={selection.clippedImage}
                    alt={`Selection ${selection.id}`}
                    className="w-full border rounded"
                  />
                  <Button
                    variant="destructive"
                    size="sm"
                    className="absolute top-1 right-1"
                    onClick={() => removeSelection(selection.id)}
                  >
                    Remove
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        <Button
          onClick={saveGame}
          disabled={
            isProcessing || !image1 || !image2 || selections.length === 0
          }
          className="w-full"
        >
          {isProcessing ? "Saving Game..." : "Save Game"}
        </Button>
      </CardContent>
    </Card>
  );
};

export default AdminPanel;
