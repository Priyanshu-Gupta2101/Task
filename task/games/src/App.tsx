import { lazy, Suspense, type ComponentType } from "react";
import { createBrowserRouter, Navigate } from "react-router";
import { RouterProvider } from "react-router/dom";
import { Layout } from "@/components/Layout";
import NotFound from "@/components/NotFound";
import Home from "@/pages/Home";

// Each game is its own chunk, so the hub loads fast.
const page = (load: () => Promise<{ default: ComponentType }>) => {
  const Component = lazy(load);
  return (
    <Suspense fallback={<p className="p-10 text-center font-bold text-ink-soft">Loading…</p>}>
      <Component />
    </Suspense>
  );
};

const router = createBrowserRouter(
  [
    {
      element: <Layout />,
      children: [
        { index: true, element: <Home /> },
        { path: "quiz", element: page(() => import("@/games/quiz/QuizGame")) },
        { path: "memory", element: page(() => import("@/games/memory/MemoryGame")) },
        { path: "typing", element: page(() => import("@/games/typing/TypingGame")) },
        { path: "classification", element: page(() => import("@/games/classification/HabitatSort")) },
        { path: "flashcard", element: page(() => import("@/games/flashcards/Flashcards")) },
        { path: "count", element: page(() => import("@/games/count/CountAndSort")) },
        { path: "maze", element: page(() => import("@/games/maze/MazeGame")) },
        { path: "diff", element: page(() => import("@/games/spot-difference/PuzzleGallery")) },
        { path: "diff/play/:puzzleId", element: page(() => import("@/games/spot-difference/SpotTheDifference")) },
        { path: "diff/create", element: page(() => import("@/games/spot-difference/PuzzleEditor")) },
        // Old URL for the puzzle editor.
        { path: "admin", element: <Navigate to="/diff/create" replace /> },
        { path: "*", element: <NotFound /> },
      ],
    },
  ],
  // Served from /task/games/ in production; BASE_URL comes from vite's `base`.
  { basename: import.meta.env.BASE_URL },
);

export default function App() {
  return <RouterProvider router={router} />;
}
