export interface Country {
  id: number;
  country: string;
  capital: string;
  currency: string;
  currencyCode: string;
  flag: string;
  alphabet: string;
}

export type QuestionType =
  | 'capital-of-country'   // What is the capital of India?
  | 'currency-of-country'  // What is the currency of Japan?
  | 'country-of-capital'   // Tokyo is the capital of?
  | 'country-of-currency'; // Indian Rupee belongs to?

export interface QuizQuestion {
  id: number;
  type: QuestionType;
  questionText: string;
  correctAnswer: string;
  options: string[];
  country: Country;
  userAnswer?: string;
  isCorrect?: boolean;
}

export interface QuizState {
  alphabet: string; // "A" - "Z" or "ALL"
  questionCountSetting: number | 'all'; // 10, 20, or 'all'
  questions: QuizQuestion[];
  currentQuestionIndex: number;
  isFinished: boolean;
  startTime: number;
}

export interface GameStats {
  totalQuizzes: number;
  averageScore: number;
  bestScore: number;
  accuracy: number;
  currentStreak: number;
  lastQuizDate?: string; // For calculating streak days
  masteredCountryIds: number[]; // Set of country IDs answered correctly in quizzes
}

export interface QuizResultHistory {
  date: string;
  score: number;
  totalQuestions: number;
  accuracy: number;
  alphabet: string;
}
