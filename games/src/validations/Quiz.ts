// types/QuizConfig.ts

export type QuizThemeConfig = {
  colors: {
    primary: string;
    secondary: string;
    text: string;
    background: string;
    correctAnswer: string;
    wrongAnswer: string;
    optionBackground: string;
    optionHover: string;
  };
  fonts: {
    questionFont: string;
    optionFont: string;
  };
  images: {
    backgroundImage?: string;
    optionBackgroundImage?: string;
    completionImage?: string;
  };
  animation: {
    enableConfetti: boolean;
    confettiColors: string[];
    enableTransitions: boolean;
  };
}

export type QuizOption = {
  text: string;
  image?: string;
}

export type QuizQuestion = {
  id: number;
  question: string;
  questionImage?: string;
  options: QuizOption[];
  correctAnswers: string[]; // Array to support multiple correct answers
  explanation?: string;
}

export type QuizConfig = {
  title: string;
  description?: string;
  theme: QuizThemeConfig;
  questions: QuizQuestion[];
  settings: {
    allowMultipleAnswers: boolean;
    randomizeQuestions: boolean;
    randomizeOptions: boolean;
    showProgress: boolean;
    showStreak: boolean;
    passingScore: number;
    timeLimit?: number; // in seconds, per question
  };
  messages: {
    correctAnswer?: string;
    wrongAnswer?: string;
    completion?: string;
    timeUp?: string;
  };
}