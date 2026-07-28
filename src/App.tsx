import { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Home } from './components/Home';
import { StudyMode } from './components/StudyMode';
import { TestMode } from './components/TestMode';
import { ResultPage } from './components/ResultPage';
import { Statistics } from './components/Statistics';
import type { GameStats, QuizQuestion } from './types';

const LOCAL_STORAGE_KEY = 'geopro_stats_v1';

const getLocalDateString = (d: Date): string => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const DEFAULT_STATS: GameStats = {
  totalQuizzes: 0,
  averageScore: 0, // Cumulative average percent
  bestScore: 0,
  accuracy: 0,
  currentStreak: 0,
  lastQuizDate: undefined,
  masteredCountryIds: []
};

// Internal structure to calculate cumulative accuracy correctly
interface InternalStats extends GameStats {
  totalQuestionsCount: number;
  totalCorrectCount: number;
}

const DEFAULT_INTERNAL_STATS: InternalStats = {
  ...DEFAULT_STATS,
  totalQuestionsCount: 0,
  totalCorrectCount: 0
};

function App() {
  const [currentView, setView] = useState<'home' | 'study' | 'test' | 'stats' | 'results'>('home');
  const [internalStats, setInternalStats] = useState<InternalStats>(DEFAULT_INTERNAL_STATS);
  
  // Quiz state parameters for retrying and viewing results
  const [activeQuizQuestions, setActiveQuizQuestions] = useState<QuizQuestion[]>([]);
  const [activeQuizAlphabet, setActiveQuizAlphabet] = useState<string>('ALL');
  const [activeQuizCountSetting, setActiveQuizCountSetting] = useState<number | 'all'>(10);

  // Load stats from Local Storage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as InternalStats;
        
        // Migrate legacy formats if necessary
        const migratedStats: InternalStats = {
          totalQuizzes: parsed.totalQuizzes ?? 0,
          averageScore: parsed.averageScore ?? 0,
          bestScore: parsed.bestScore ?? 0,
          accuracy: parsed.accuracy ?? 0,
          currentStreak: parsed.currentStreak ?? 0,
          lastQuizDate: parsed.lastQuizDate,
          masteredCountryIds: parsed.masteredCountryIds ?? [],
          totalQuestionsCount: parsed.totalQuestionsCount ?? 0,
          totalCorrectCount: parsed.totalCorrectCount ?? 0
        };

        // Check if streak was broken (last quiz was before yesterday)
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        const todayStr = getLocalDateString(today);
        const yesterdayStr = getLocalDateString(yesterday);

        if (migratedStats.lastQuizDate && migratedStats.lastQuizDate !== todayStr && migratedStats.lastQuizDate !== yesterdayStr) {
          migratedStats.currentStreak = 0; // Streak broken
        }

        setInternalStats(migratedStats);
      }
    } catch (e) {
      console.error('Failed to load local storage statistics:', e);
    }
  }, []);

  // Save stats helper
  const saveStats = (newStats: InternalStats) => {
    setInternalStats(newStats);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newStats));
    } catch (e) {
      console.error('Failed to save local storage statistics:', e);
    }
  };

  // Reset stats callback
  const handleResetStats = () => {
    saveStats(DEFAULT_INTERNAL_STATS);
  };

  // Quiz Finish Handler
  const handleQuizFinished = (
    questions: QuizQuestion[],
    alphabet: string,
    countSetting: number | 'all'
  ) => {
    setActiveQuizQuestions(questions);
    setActiveQuizAlphabet(alphabet);
    setActiveQuizCountSetting(countSetting);

    // Calculate score details for this quiz
    const totalQuestions = questions.length;
    const correctCount = questions.filter(q => q.isCorrect).length;
    const quizAccuracy = Math.round((correctCount / totalQuestions) * 100);

    // Update cumulative analytics
    const newTotalQuizzes = internalStats.totalQuizzes + 1;
    const newTotalQuestionsCount = internalStats.totalQuestionsCount + totalQuestions;
    const newTotalCorrectCount = internalStats.totalCorrectCount + correctCount;
    const newAccuracy = Math.round((newTotalCorrectCount / newTotalQuestionsCount) * 100);

    // Update best score
    const newBestScore = Math.max(internalStats.bestScore, quizAccuracy);

    // Update mastered countries (add all countries answered correctly)
    const newlyCorrectCountryIds = questions
      .filter(q => q.isCorrect)
      .map(q => q.country.id);
    const updatedMasteredSet = new Set([
      ...internalStats.masteredCountryIds,
      ...newlyCorrectCountryIds
    ]);
    const newMasteredCountryIds = Array.from(updatedMasteredSet);

    // Update Streak
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    const todayStr = getLocalDateString(today);
    const yesterdayStr = getLocalDateString(yesterday);
    
    let newStreak = internalStats.currentStreak;
    if (internalStats.lastQuizDate === yesterdayStr) {
      newStreak += 1;
    } else if (internalStats.lastQuizDate !== todayStr) {
      newStreak = 1; // Played today but not yesterday (reset/start streak)
    } // If it was todayStr, streak remains same (already counted for today)

    const updatedStats: InternalStats = {
      totalQuizzes: newTotalQuizzes,
      averageScore: newAccuracy, // accuracy serves as avg percentage
      bestScore: newBestScore,
      accuracy: newAccuracy,
      currentStreak: newStreak,
      lastQuizDate: todayStr,
      masteredCountryIds: newMasteredCountryIds,
      totalQuestionsCount: newTotalQuestionsCount,
      totalCorrectCount: newTotalCorrectCount
    };

    saveStats(updatedStats);
    setView('results');
  };

  // Render view router helper
  const renderView = () => {
    switch (currentView) {
      case 'home':
        return <Home setView={setView} stats={internalStats} />;
      case 'study':
        return <StudyMode />;
      case 'test':
        return <TestMode onQuizFinished={handleQuizFinished} />;
      case 'results':
        return (
          <ResultPage
            questions={activeQuizQuestions}
            alphabet={activeQuizAlphabet}
            countSetting={activeQuizCountSetting}
            onRetry={() => setView('test')}
            onGoHome={() => setView('home')}
            setView={setView}
          />
        );
      case 'stats':
        return <Statistics stats={internalStats} onResetStats={handleResetStats} />;
      default:
        return <Home setView={setView} stats={internalStats} />;
    }
  };

  return (
    <div className="min-h-screen bg-dark-bg text-gray-100 flex flex-col font-sans selection:bg-brand-indigo/35 selection:text-white">
      {/* Navigation Header */}
      <Navbar 
        currentView={currentView === 'results' ? 'test' : currentView} 
        setView={setView} 
        streak={internalStats.currentStreak} 
      />

      {/* Main Content Area */}
      <main className="flex-grow">
        {renderView()}
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-6 text-center bg-white/[0.01]">
        <p className="text-xs text-gray-500 flex items-center justify-center gap-1.5">
          <img src="/countrycapital_logo.png" className="h-4 w-4 object-contain rounded" alt="" />
          <span>Geo Pro &bull; Made with React, TypeScript & Tailwind CSS &bull; {new Date().getFullYear()}</span>
        </p>
      </footer>
    </div>
  );
}

export default App;
