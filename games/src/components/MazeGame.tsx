"use client";

import React, { useState, useMemo, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Trophy } from "lucide-react";

type Cell = [number, number, number, number];
type Maze = Cell[][];

interface Position {
  x: number;
  y: number;
}

function generateMaze(x: number, y: number): Maze {
  const totalCells = x * y;
  const maze: Maze = [];
  const unvisited: boolean[][] = [];

  for (let i = 0; i < y; i++) {
    maze[i] = [];
    unvisited[i] = [];
    for (let j = 0; j < x; j++) {
      maze[i][j] = [0, 0, 0, 0];
      unvisited[i][j] = true;
    }
  }

  let currentCell: Position = {
    x: Math.floor(Math.random() * x),
    y: Math.floor(Math.random() * y),
  };
  const path: Position[] = [currentCell];
  unvisited[currentCell.y][currentCell.x] = false;
  let visited = 1;

  while (visited < totalCells) {
    const pot: [number, number, number, number][] = [
      [currentCell.y - 1, currentCell.x, 0, 2],
      [currentCell.y, currentCell.x + 1, 1, 3],
      [currentCell.y + 1, currentCell.x, 2, 0],
      [currentCell.y, currentCell.x - 1, 3, 1],
    ];
    const neighbors: [number, number, number, number][] = [];

    for (let l = 0; l < 4; l++) {
      if (
        pot[l][0] > -1 &&
        pot[l][0] < y &&
        pot[l][1] > -1 &&
        pot[l][1] < x &&
        unvisited[pot[l][0]][pot[l][1]]
      ) {
        neighbors.push(pot[l]);
      }
    }

    if (neighbors.length) {
      const next = neighbors[Math.floor(Math.random() * neighbors.length)];
      maze[currentCell.y][currentCell.x][next[2]] = 1;
      maze[next[0]][next[1]][next[3]] = 1;
      unvisited[next[0]][next[1]] = false;
      visited++;
      currentCell = { y: next[0], x: next[1] };
      path.push(currentCell);
    } else {
      currentCell = path.pop()!;
    }
  }
  return maze;
}

function solve(
  maze: Maze,
  startX = 0,
  startY = 0,
  endX = maze.length - 1,
  endY = maze[0].length - 1
): Position[] {
  const visited: boolean[][] = [];
  for (let x = 0; x < maze.length; x++) {
    visited[x] = [];
    for (let y = 0; y < maze[x].length; y++) {
      visited[x][y] = false;
    }
  }

  const solution: Position[] = [];
  let currentX = startX;
  let currentY = startY;
  let options: Position[] = [];

  while (currentX !== endX || currentY !== endY) {
    visited[currentX][currentY] = true;
    options = getOptions(currentX, currentY, maze, visited);

    if (options.length === 0) {
      const [newX, newY] = solution.pop()!;
      currentX = newX;
      currentY = newY;
    } else {
      solution.push({ x: currentX, y: currentY });
      const [newX, newY] = options[0];
      currentX = newX;
      currentY = newY;
    }
  }

  solution.push({ x: currentX, y: currentY });
  return solution;
}

function getOptions(
  x: number,
  y: number,
  maze: Maze,
  visited: boolean[][]
): Position[] {
  const options: Position[] = [];
  const cell = maze[x][y];
  const rows = maze.length;
  const cols = maze[0].length;

  if (x + 1 < rows && !visited[x + 1][y] && cell[2] === 1) {
    options.push({ x: x + 1, y });
  }
  if (y + 1 < cols && !visited[x][y + 1] && cell[1] === 1) {
    options.push({ x, y: y + 1 });
  }
  if (y - 1 >= 0 && !visited[x][y - 1] && cell[3] === 1) {
    options.push({ x, y: y - 1 });
  }
  if (x - 1 >= 0 && !visited[x - 1][y] && cell[0] === 1) {
    options.push({ x: x - 1, y });
  }

  return options;
}

export default function MazeGame() {
  const [gameId, setGameId] = useState(1);
  const [status, setStatus] = useState("playing");
  const [size, setSize] = useState(10);
  const [cheatMode, setCheatMode] = useState(false);
  const [userPosition, setUserPosition] = useState<Position>({ x: 0, y: 0 });

  const maze = useMemo(() => generateMaze(size, size), [size, gameId]);
  const solution = useMemo(() => {
    const s = new Set<string>();
    const solutionPath = solve(maze, userPosition.x, userPosition.y);
    solutionPath.forEach((path) => {
      s.add(`${path.x}-${path.y}`);
    });
    return s;
  }, [size, userPosition.x, userPosition.y, gameId]);

  useEffect(() => {
    const lastRowIndex = maze.length - 1;
    const lastColIndex = maze[0].length - 1;
    if (userPosition.x === lastRowIndex && userPosition.y === lastColIndex) {
      setStatus("won");
    }
  }, [userPosition.x, userPosition.y, maze]);

  const makeClassName = (i: number, j: number) => {
    const rows = maze.length;
    const cols = maze[0].length;
    const classes = ["w-5 h-5 border-gray-300"];

    if (maze[i][j][0] === 0) classes.push("border-t-2");
    if (maze[i][j][1] === 0) classes.push("border-r-2");
    if (maze[i][j][2] === 0) classes.push("border-b-2");
    if (maze[i][j][3] === 0) classes.push("border-l-2");
    if (i === rows - 1 && j === cols - 1) classes.push("bg-green-500");
    if (i === userPosition.x && j === userPosition.y)
      classes.push("bg-red-500");
    if (cheatMode && solution.has(`${i}-${j}`)) classes.push("bg-yellow-200");

    return classes.join(" ");
  };

  const handleMove = (e: React.KeyboardEvent) => {
    e.preventDefault();
    if (status !== "playing") return;

    const key = e.code;
    const { x, y } = userPosition;

    if ((key === "ArrowUp" || key === "KeyW") && maze[x][y][0] === 1) {
      setUserPosition({ x: x - 1, y });
    }
    if ((key === "ArrowRight" || key === "KeyD") && maze[x][y][1] === 1) {
      setUserPosition({ x, y: y + 1 });
    }
    if ((key === "ArrowDown" || key === "KeyS") && maze[x][y][2] === 1) {
      setUserPosition({ x: x + 1, y });
    }
    if ((key === "ArrowLeft" || key === "KeyA") && maze[x][y][3] === 1) {
      setUserPosition({ x, y: y - 1 });
    }
  };

  const handleUpdateSettings = () => {
    const newSize = Number(
      (document.querySelector("input[name='mazeSize']") as HTMLInputElement)
        .value
    );
    setSize(newSize);
    setUserPosition({ x: 0, y: 0 });
    setStatus("playing");
    setGameId(gameId + 1);
  };

  return (
    <div
      className="flex flex-col items-center p-4 h-full"
      onKeyDown={handleMove}
      tabIndex={-1}
    >
      <Card className="w-full max-w-md mb-4">
        <CardContent className="p-4 space-y-4">
          <div className="flex items-center space-x-2">
            <Label htmlFor="mazeSize">Size of maze (5-40):</Label>
            <Input
              type="number"
              id="mazeSize"
              name="mazeSize"
              min="5"
              max="40"
              defaultValue="10"
              className="w-20"
            />
          </div>
          <Button onClick={handleUpdateSettings}>
            Restart game with new settings
          </Button>
          <p className="text-sm text-gray-500">
            Use WSAD or Arrow Keys to move
          </p>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="cheatMode"
              checked={cheatMode}
              onCheckedChange={(checked) => setCheatMode(checked as boolean)}
            />
            <Label htmlFor="cheatMode">Cheat mode</Label>
          </div>
        </CardContent>
      </Card>

      <div className="border-2 border-gray-300">
        {maze.map((row, i) => (
          <div key={`row-${i}`} className="flex">
            {row.map((_, j) => (
              <div key={`cell-${i}-${j}`} className={makeClassName(i, j)} />
            ))}
          </div>
        ))}
      </div>

      {status !== "playing" && (
        <Card className="mt-4 w-full max-w-md" onClick={handleUpdateSettings}>
          <CardContent className="p-4 text-center">
            <Trophy className="w-12 h-12 text-yellow-500 mx-auto mb-2" />
            <p className="text-xl font-bold text-green-600">
              You won! (click here to play again)
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
