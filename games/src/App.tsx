import "./App.css";
import { Routes, Route, BrowserRouter as Router } from "react-router-dom";
import Home from "@/components/Home";
import NotFound from "@/components/NotFound";
import QuizGame from "@/components/QuizGame";
import MemoryGame from "@/components/Memory";
import TypingGame from "@/components/TypingGame";
import ClassificationGame from "@/components/Classification";
import FlashcardGame from "@/components/FlaskCard";
import CountingSortingGame from "@/components/CountingSortingGame";
import MazeGame from "@/components/MazeGame";
import DifferenceGame from "./components/Difference";
import AdminPanel from "./components/AdminPanel";
import quizConfig from "@/json/QuizConfig.json";
import GamePanel from "./components/GamePanel";

function App() {
  return (
    <Router>
      <Routes>
        <Route index element={<Home />} />
        <Route path="/quiz" element={<QuizGame config={quizConfig} />} />
        <Route path="/memory" element={<MemoryGame />} />
        <Route path="/typing" element={<TypingGame />} />
        <Route path="/classification" element={<ClassificationGame />} />
        <Route path="/flashcard" element={<FlashcardGame />} />
        <Route path="/count" element={<CountingSortingGame />} />
        <Route path="/maze" element={<MazeGame />} />
        <Route
          path="/diff"
          element={
            <DifferenceGame gameId="356f8eaa-5745-4b0e-91f8-fb73bfe1cd26" />
          }
        />
        <Route path="/admin" element={<AdminPanel />} />

        <Route path="/game/panel" element={<GamePanel />} />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}

export default App;
