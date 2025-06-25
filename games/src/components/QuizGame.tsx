import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Trophy, XCircle, CheckCircle2, Timer } from "lucide-react";
import confetti from "canvas-confetti";
import { QuizConfig, QuizQuestion } from "@/validations/Quiz";

const celebrateCompletion = (colors: string[]) => {
  const end = Date.now() + 3000;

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

interface CustomizableQuizProps {
  config: QuizConfig;
}

const QuizGame = ({ config }: CustomizableQuizProps) => {
  const [initialized, setInitialized] = useState(false);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<string[]>([]);
  const [isAnswered, setIsAnswered] = useState(false);
  const [stats, setStats] = useState({
    correct: 0,
    total: 0,
    streak: 0,
  });
  const [gameOver, setGameOver] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(
    config.settings.timeLimit || null
  );

  // Initialize questions
  useEffect(() => {
    const questionsList = [...config.questions];
    if (config.settings.randomizeQuestions) {
      questionsList.sort(() => Math.random() - 0.5);
    }
    setQuestions(questionsList);
    setInitialized(true);
  }, [config.questions, config.settings.randomizeQuestions]);

  useEffect(() => {
    if (timeRemaining === null) return;
    if (timeRemaining === 0 || isAnswered) return;

    const timer = setInterval(() => {
      setTimeRemaining((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);

    return () => clearInterval(timer);
  }, [timeRemaining, isAnswered]);

  useEffect(() => {
    if (timeRemaining === 0 && !isAnswered) {
      handleAnswerSubmit();
    }
  }, [timeRemaining]);

  // Guard clause for initialization
  if (!initialized || questions.length === 0) {
    return (
      <Card className="w-full max-w-2xl mx-auto mt-8">
        <CardContent className="text-center py-8">Loading quiz...</CardContent>
      </Card>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];

  // Guard clause for current question
  if (!currentQuestion) {
    return (
      <Card className="w-full max-w-2xl mx-auto mt-8">
        <CardContent className="text-center py-8">
          Error loading question.
        </CardContent>
      </Card>
    );
  }

  const handleAnswerSelect = (answer: string) => {
    if (isAnswered) return;

    if (config.settings.allowMultipleAnswers) {
      setSelectedAnswers((prev) =>
        prev.includes(answer)
          ? prev.filter((a) => a !== answer)
          : [...prev, answer]
      );
    } else {
      setSelectedAnswers([answer]);
    }
  };

  const handleAnswerSubmit = () => {
    if (isAnswered) return;

    const isCorrect = config.settings.allowMultipleAnswers
      ? currentQuestion.correctAnswers.every((answer) =>
          selectedAnswers.includes(answer)
        ) && selectedAnswers.length === currentQuestion.correctAnswers.length
      : currentQuestion.correctAnswers.includes(selectedAnswers[0]);

    setIsAnswered(true);
    setStats((prev) => ({
      correct: isCorrect ? prev.correct + 1 : prev.correct,
      total: prev.total + 1,
      streak: isCorrect ? prev.streak + 1 : 0,
    }));
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
      setSelectedAnswers([]);
      setIsAnswered(false);
      setTimeRemaining(config.settings.timeLimit || null);
    } else {
      setGameOver(true);
      const score = (stats.correct / questions.length) * 100;
      if (
        score >= config.settings.passingScore &&
        config.theme.animation.enableConfetti
      ) {
        celebrateCompletion(config.theme.animation.confettiColors);
      }
    }
  };

  const resetQuiz = () => {
    const questionsList = [...config.questions];
    if (config.settings.randomizeQuestions) {
      questionsList.sort(() => Math.random() - 0.5);
    }
    setQuestions(questionsList);
    setCurrentQuestionIndex(0);
    setSelectedAnswers([]);
    setIsAnswered(false);
    setStats({ correct: 0, total: 0, streak: 0 });
    setGameOver(false);
    setTimeRemaining(config.settings.timeLimit || null);
  };

  const getButtonStyles = (option: string) => {
    if (!isAnswered) {
      return {
        backgroundColor: config.theme.colors.optionBackground,
        color: config.theme.colors.text,
        backgroundImage: config.theme.images.optionBackgroundImage,
      };
    }

    if (currentQuestion.correctAnswers.includes(option)) {
      return {
        backgroundColor: config.theme.colors.correctAnswer,
        color: "white",
      };
    }

    if (selectedAnswers.includes(option)) {
      return {
        backgroundColor: config.theme.colors.wrongAnswer,
        color: "white",
      };
    }

    return {
      backgroundColor: config.theme.colors.optionBackground,
      color: config.theme.colors.text,
    };
  };

  if (gameOver) {
    const score = Math.round((stats.correct / stats.total) * 100);
    const passed = score >= config.settings.passingScore;

    return (
      <Card
        className="w-full max-w-2xl mx-auto mt-8"
        style={{
          backgroundColor: config.theme.colors.background,
          backgroundImage: config.theme.images.backgroundImage,
        }}
      >
        <CardHeader>
          <CardTitle
            className="text-center"
            style={{ color: config.theme.colors.text }}
          >
            <Trophy
              className="w-16 h-16 mx-auto mb-4"
              style={{
                color: passed
                  ? config.theme.colors.correctAnswer
                  : config.theme.colors.wrongAnswer,
              }}
            />
            {config.messages.completion || "Quiz Complete!"}
          </CardTitle>
          <CardDescription
            className="text-center text-xl"
            style={{ color: config.theme.colors.text }}
          >
            Your Score: {score}%
          </CardDescription>
        </CardHeader>
        <CardContent
          className="text-center"
          style={{ color: config.theme.colors.text }}
        >
          <p className="mb-4">
            You got {stats.correct} out of {stats.total} questions correct!
          </p>
          <Button
            onClick={resetQuiz}
            className="mt-4"
            style={{
              backgroundColor: config.theme.colors.primary,
              color: "white",
            }}
          >
            Play Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  // Main quiz interface
  return (
    <Card
      className="w-full max-w-2xl mx-auto mt-8"
      style={{
        backgroundColor: config.theme.colors.background,
        backgroundImage: config.theme.images.backgroundImage,
      }}
    >
      <CardHeader>
        <div className="flex justify-between items-center mb-4">
          <div className="text-sm" style={{ color: config.theme.colors.text }}>
            Question {currentQuestionIndex + 1}/{questions.length}
          </div>
          <div className="flex items-center gap-2">
            {timeRemaining !== null && (
              <div
                className="flex items-center mr-4"
                style={{ color: config.theme.colors.text }}
              >
                <Timer className="w-4 h-4 mr-1" />
                {timeRemaining}s
              </div>
            )}
            <CheckCircle2
              className="w-4 h-4"
              style={{ color: config.theme.colors.correctAnswer }}
            />
            <span style={{ color: config.theme.colors.text }}>
              {stats.correct}
            </span>
            <XCircle
              className="w-4 h-4 ml-2"
              style={{ color: config.theme.colors.wrongAnswer }}
            />
            <span style={{ color: config.theme.colors.text }}>
              {stats.total - stats.correct}
            </span>
          </div>
        </div>
        {config.settings.showProgress && (
          <Progress
            value={(currentQuestionIndex / questions.length) * 100}
            className="mb-4"
            style={
              {
                backgroundColor: config.theme.colors.secondary,
                "--progress-fill": config.theme.colors.primary,
              } as any
            }
          />
        )}
        <CardTitle
          className="text-xl mb-4"
          style={{
            color: config.theme.colors.text,
            fontFamily: config.theme.fonts.questionFont,
          }}
        >
          {currentQuestion.question}
        </CardTitle>
        {currentQuestion.questionImage && (
          <img
            src={currentQuestion.questionImage}
            alt="Question"
            className="w-full rounded-lg mb-4"
          />
        )}
      </CardHeader>

      <CardContent className="space-y-4">
        {currentQuestion.options.map((option, index) => (
          <div key={index} className="flex items-center gap-2">
            {option.image && (
              <img
                src={option.image}
                alt={option.text}
                className="w-12 h-12 rounded"
              />
            )}
            <Button
              onClick={() => handleAnswerSelect(option.text)}
              className="w-full justify-start text-center"
              style={{
                ...getButtonStyles(option.text),
                fontFamily: config.theme.fonts.optionFont,
              }}
              disabled={isAnswered}
            >
              {option.text}
            </Button>
          </div>
        ))}
      </CardContent>

      <CardFooter className="flex justify-between">
        {config.settings.showStreak && stats.streak > 1 && (
          <div
            className="text-sm"
            style={{ color: config.theme.colors.primary }}
          >
            🔥 {stats.streak} streak!
          </div>
        )}
        {!isAnswered && selectedAnswers.length > 0 && (
          <Button
            onClick={handleAnswerSubmit}
            style={{
              backgroundColor: config.theme.colors.primary,
              color: "white",
            }}
          >
            Submit Answer
          </Button>
        )}
        {isAnswered && (
          <Button
            onClick={handleNextQuestion}
            style={{
              backgroundColor: config.theme.colors.primary,
              color: "white",
            }}
          >
            {currentQuestionIndex === questions.length - 1
              ? "Finish Quiz"
              : "Next Question"}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
};

export default QuizGame;
