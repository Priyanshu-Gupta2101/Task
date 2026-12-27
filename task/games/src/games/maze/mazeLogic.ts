/*
 * Maze model: maze[row][col] = [top, right, bottom, left], where 1 = open passage.
 * Positions use { x: row, y: col } to match the generator and solver.
 * Generation: randomised depth-first search (recursive backtracker), so every
 * maze is "perfect" — exactly one path between any two cells.
 */
type Cell = [number, number, number, number];
export type Maze = Cell[][];

export interface Position {
  x: number;
  y: number;
}

export function generateMaze(x: number, y: number): Maze {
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

export function solve(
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

  while (currentX !== endX || currentY !== endY) {
    visited[currentX][currentY] = true;
    const options = getOptions(currentX, currentY, maze, visited);

    if (options.length === 0) {
      const prev = solution.pop();
      if (!prev) break; // unreachable in a perfect maze
      currentX = prev.x;
      currentY = prev.y;
    } else {
      solution.push({ x: currentX, y: currentY });
      currentX = options[0].x;
      currentY = options[0].y;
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

