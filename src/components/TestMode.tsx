import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { HelpCircle, CheckCircle, XCircle, ArrowRight, Play, Keyboard } from 'lucide-react';
import countriesData from '../data/countries.json';
import type { Country, QuizQuestion, QuestionType, QuizState } from '../types';

interface TestModeProps {
  onQuizFinished: (questions: QuizQuestion[], alphabet: string, countSetting: number | 'all') => void;
}

export const TestMode: React.FC<TestModeProps> = ({ onQuizFinished }) => {
  const countries = countriesData as Country[];

  // Quiz Setup State
  const [selectedAlphabet, setSelectedAlphabet] = useState<string | null>(null);
  const [questionCount, setQuestionCount] = useState<number | 'all'>(10);
  const [quizState, setQuizState] = useState<QuizState | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);

  // Group countries by alphabet for letter counts
  const letterCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    countries.forEach(c => {
      counts[c.alphabet] = (counts[c.alphabet] || 0) + 1;
    });
    return counts;
  }, [countries]);

  const alphabets = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  // Shuffle array helper
  const shuffleArray = <T,>(arr: T[]): T[] => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  // Generate options helper
  const generateOptions = (
    correctVal: string, 
    type: QuestionType, 
    allCountries: Country[]
  ): string[] => {
    const optionsSet = new Set<string>([correctVal]);
    
    // Determine wrong options pool
    let pool: string[] = [];
    if (type === 'capital-of-country') {
      pool = allCountries.map(c => c.capital).filter(Boolean);
    } else if (type === 'currency-of-country') {
      pool = allCountries.map(c => c.currency).filter(Boolean);
    } else { // country-of-capital or country-of-currency
      pool = allCountries.map(c => c.country).filter(Boolean);
    }

    // Shuffle pool to pick random items
    const shuffledPool = shuffleArray(pool);
    
    for (const item of shuffledPool) {
      if (optionsSet.size >= 4) break;
      if (item.toLowerCase() !== correctVal.toLowerCase()) {
        optionsSet.add(item);
      }
    }

    // Convert back to array and shuffle
    return shuffleArray(Array.from(optionsSet));
  };

  // Start Quiz Action
  const startQuiz = () => {
    if (!selectedAlphabet) return;

    // Filter available countries based on selected alphabet
    const targetCountries = selectedAlphabet === 'ALL'
      ? countries
      : countries.filter(c => c.alphabet === selectedAlphabet);

    if (targetCountries.length === 0) return;

    // Shuffle target countries
    const shuffledTargets = shuffleArray(targetCountries);
    
    // Determine count
    const finalCount = questionCount === 'all'
      ? shuffledTargets.length
      : Math.min(questionCount, shuffledTargets.length);

    // Pick top N countries
    const selectedCountries = shuffledTargets.slice(0, finalCount);

    // Generate questions
    const generatedQuestions: QuizQuestion[] = selectedCountries.map((country, idx) => {
      const questionTypes: QuestionType[] = [
        'capital-of-country',
        'currency-of-country',
        'country-of-capital',
        'country-of-currency'
      ];
      const selectedType = questionTypes[Math.floor(Math.random() * questionTypes.length)];
      
      let questionText = '';
      let correctAnswer = '';

      switch (selectedType) {
        case 'capital-of-country':
          questionText = `What is the capital of ${country.country}?`;
          correctAnswer = country.capital;
          break;
        case 'currency-of-country':
          questionText = `What is the currency of ${country.country}?`;
          correctAnswer = country.currency;
          break;
        case 'country-of-capital':
          questionText = `${country.capital} is the capital of?`;
          correctAnswer = country.country;
          break;
        case 'country-of-currency':
          questionText = `${country.currency} belongs to?`;
          correctAnswer = country.country;
          break;
      }

      const options = generateOptions(correctAnswer, selectedType, countries);

      return {
        id: idx + 1,
        type: selectedType,
        questionText,
        correctAnswer,
        options,
        country
      };
    });

    setQuizState({
      alphabet: selectedAlphabet,
      questionCountSetting: questionCount,
      questions: generatedQuestions,
      currentQuestionIndex: 0,
      isFinished: false,
      startTime: Date.now()
    });
    setSelectedAnswer(null);
    setIsAnswered(false);
  };

  const activeQuestion = quizState ? quizState.questions[quizState.currentQuestionIndex] : null;

  // Handle Answer Selection
  const selectOption = useCallback((option: string) => {
    if (isAnswered || !activeQuestion) return;
    
    setSelectedAnswer(option);
    setIsAnswered(true);
    
    // Save answer in state
    activeQuestion.userAnswer = option;
    activeQuestion.isCorrect = option === activeQuestion.correctAnswer;
  }, [isAnswered, activeQuestion]);

  // Handle Next Question
  const nextQuestion = useCallback(() => {
    if (!quizState) return;

    const nextIndex = quizState.currentQuestionIndex + 1;
    if (nextIndex >= quizState.questions.length) {
      // Quiz Finished
      onQuizFinished(quizState.questions, quizState.alphabet, quizState.questionCountSetting);
      setQuizState(null);
    } else {
      setQuizState({
        ...quizState,
        currentQuestionIndex: nextIndex
      });
      setSelectedAnswer(null);
      setIsAnswered(false);
    }
  }, [quizState, onQuizFinished]);

  // Keyboard controls listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!quizState || !activeQuestion) return;

      const key = e.key;

      if (!isAnswered) {
        if (key === '1') selectOption(activeQuestion.options[0]);
        if (key === '2' && activeQuestion.options.length > 1) selectOption(activeQuestion.options[1]);
        if (key === '3' && activeQuestion.options.length > 2) selectOption(activeQuestion.options[2]);
        if (key === '4' && activeQuestion.options.length > 3) selectOption(activeQuestion.options[3]);
      } else {
        if (key === 'Enter' || key === ' ' || key === 'ArrowRight') {
          e.preventDefault();
          nextQuestion();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [quizState, activeQuestion, isAnswered, selectOption, nextQuestion]);

  // Statistics derived in real-time
  const { correctCount, wrongCount, progressPercent } = useMemo(() => {
    if (!quizState) return { correctCount: 0, wrongCount: 0, progressPercent: 0 };
    const answeredCount = quizState.questions.filter(q => q.userAnswer !== undefined).length;
    const correct = quizState.questions.filter(q => q.userAnswer !== undefined && q.isCorrect).length;
    const wrong = answeredCount - correct;
    
    return {
      correctCount: correct,
      wrongCount: wrong,
      progressPercent: Math.round((answeredCount / quizState.questions.length) * 100)
    };
  }, [quizState]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 animate-slide-up">
      {/* 1. QUIZ CONFIGURATION SCREEN */}
      {!quizState ? (
        <div className="rounded-2xl border border-white/5 bg-card-bg p-6 sm:p-10 shadow-xl">
          <div className="text-center mb-8">
            <HelpCircle className="mx-auto h-12 w-12 text-brand-purple mb-4" />
            <h1 className="font-sans text-2xl font-black text-white sm:text-3xl">Configure Your Quiz</h1>
            <p className="mt-2 text-sm text-gray-400">
              Select a country letter category and quiz length to begin.
            </p>
          </div>

          {/* Letter Selection */}
          <div className="mb-8">
            <label className="block text-sm font-bold text-gray-300 mb-4 text-left">Choose Alphabet Category</label>
            <div className="grid grid-cols-5 gap-2 sm:grid-cols-7 md:grid-cols-9">
              {/* ALL option */}
              <button
                onClick={() => setSelectedAlphabet('ALL')}
                className={`rounded-xl py-3 text-sm font-bold border transition-all ${
                  selectedAlphabet === 'ALL'
                    ? 'bg-brand-purple border-brand-purple text-white shadow-md shadow-brand-purple/25'
                    : 'bg-dark-bg border-white/5 text-gray-300 hover:border-white/10 hover:text-white'
                }`}
              >
                ALL
                <span className="block text-[10px] font-medium text-gray-500 mt-0.5">({countries.length})</span>
              </button>

              {/* A-Z options */}
              {alphabets.map(letter => {
                const count = letterCounts[letter] || 0;
                const isDisabled = count === 0;

                return (
                  <button
                    key={letter}
                    disabled={isDisabled}
                    onClick={() => setSelectedAlphabet(letter)}
                    className={`rounded-xl py-3 text-sm font-bold border transition-all ${
                      isDisabled 
                        ? 'opacity-20 cursor-not-allowed bg-dark-bg/50 border-white/5 text-gray-600'
                        : selectedAlphabet === letter
                        ? 'bg-brand-purple border-brand-purple text-white shadow-md shadow-brand-purple/25'
                        : 'bg-dark-bg border-white/5 text-gray-300 hover:border-white/10 hover:text-white'
                    }`}
                  >
                    {letter}
                    <span className="block text-[10px] font-medium text-gray-500 mt-0.5">({count})</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Question Count Selection */}
          {selectedAlphabet && (
            <div className="mb-8 animate-slide-up">
              <label className="block text-sm font-bold text-gray-300 mb-4 text-left">Number of Questions</label>
              <div className="flex gap-4">
                {[10, 20].map((count) => {
                  const maxCount = selectedAlphabet === 'ALL' ? countries.length : (letterCounts[selectedAlphabet] || 0);
                  const isSelectable = maxCount >= count;
                  
                  return (
                    <button
                      key={count}
                      disabled={!isSelectable}
                      onClick={() => setQuestionCount(count)}
                      className={`flex-1 rounded-xl py-4 font-bold border transition-all text-center ${
                        !isSelectable
                          ? 'opacity-30 cursor-not-allowed bg-dark-bg/30 border-white/5 text-gray-600'
                          : questionCount === count
                          ? 'bg-white/10 border-brand-purple text-brand-purple shadow-sm'
                          : 'bg-dark-bg border-white/5 text-gray-400 hover:border-white/10 hover:text-white'
                      }`}
                    >
                      {count} Questions
                    </button>
                  );
                })}
                <button
                  onClick={() => setQuestionCount('all')}
                  className={`flex-1 rounded-xl py-4 font-bold border transition-all text-center ${
                    questionCount === 'all'
                      ? 'bg-white/10 border-brand-purple text-brand-purple shadow-sm'
                      : 'bg-dark-bg border-white/5 text-gray-400 hover:border-white/10 hover:text-white'
                  }`}
                >
                  All Available
                  <span className="block text-[10px] font-medium text-gray-500 mt-0.5">
                    ({selectedAlphabet === 'ALL' ? countries.length : (letterCounts[selectedAlphabet] || 0)} total)
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* Start CTA */}
          <button
            disabled={!selectedAlphabet}
            onClick={startQuiz}
            className={`w-full flex items-center justify-center space-x-2 rounded-xl py-4 text-base font-bold text-white transition-all shadow-lg ${
              selectedAlphabet
                ? 'bg-brand-purple hover:bg-brand-purple/90 shadow-brand-purple/20 cursor-pointer'
                : 'bg-white/5 border border-white/5 text-gray-500 cursor-not-allowed'
            }`}
          >
            <Play className="h-5 w-5 fill-current" />
            <span>Start Practice Quiz</span>
          </button>
        </div>
      ) : (
        /* 2. ACTIVE QUIZ PLAYPLAY SCREEN */
        <div className="rounded-2xl border border-white/5 bg-card-bg p-6 sm:p-10 shadow-xl animate-slide-up">
          {/* Header Stats */}
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-bold text-gray-400">
              Question <strong className="text-white text-base">{quizState.currentQuestionIndex + 1}</strong> of <strong className="text-white">{quizState.questions.length}</strong>
            </span>
            <div className="flex space-x-3 text-xs sm:text-sm font-bold">
              <span className="flex items-center space-x-1 text-brand-emerald bg-brand-emerald/10 px-2.5 py-1 rounded-lg">
                <CheckCircle className="h-4 w-4 shrink-0" />
                <span>{correctCount} Correct</span>
              </span>
              <span className="flex items-center space-x-1 text-brand-rose bg-brand-rose/10 px-2.5 py-1 rounded-lg">
                <XCircle className="h-4 w-4 shrink-0" />
                <span>{wrongCount} Wrong</span>
              </span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="h-2 w-full rounded-full bg-white/5 overflow-hidden mb-8">
            <div 
              className="h-full bg-gradient-to-r from-brand-purple to-brand-indigo rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>

          {/* Active Question Box */}
          {activeQuestion && (
            <div className="mb-8">
              <div className="text-center py-6 sm:py-8 border border-white/5 bg-dark-bg/40 rounded-2xl mb-8">
                {/* Visual Cue (Flags) if it belongs to the question */}
                {(activeQuestion.type === 'capital-of-country' || activeQuestion.type === 'currency-of-country') && (
                  <span className="block text-6xl select-none mb-3">{activeQuestion.country.flag}</span>
                )}
                <h2 className="text-xl sm:text-2xl font-black text-white px-4 leading-normal">
                  {activeQuestion.questionText}
                </h2>
              </div>

              {/* Options Grid */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {activeQuestion.options.map((option, idx) => {
                  const isCorrectAnswer = option === activeQuestion.correctAnswer;
                  const isUserSelection = option === selectedAnswer;
                  
                  let buttonClass = 'bg-dark-bg border-white/5 hover:border-brand-purple/20 hover:bg-white/[0.02] text-gray-200';
                  let statusIcon = null;

                  if (isAnswered) {
                    if (isCorrectAnswer) {
                      buttonClass = 'bg-brand-emerald/20 border-brand-emerald/50 text-brand-emerald shadow-lg shadow-brand-emerald/5';
                      statusIcon = <CheckCircle className="h-4 w-4 shrink-0" />;
                    } else if (isUserSelection) {
                      buttonClass = 'bg-brand-rose/20 border-brand-rose/50 text-brand-rose shadow-lg shadow-brand-rose/5';
                      statusIcon = <XCircle className="h-4 w-4 shrink-0" />;
                    } else {
                      buttonClass = 'opacity-40 bg-dark-bg/60 border-white/5 text-gray-500';
                    }
                  }

                  return (
                    <button
                      key={option}
                      disabled={isAnswered}
                      onClick={() => selectOption(option)}
                      className={`relative flex items-center justify-between rounded-xl border p-4.5 text-left font-semibold transition-all duration-150 ${buttonClass} ${
                        !isAnswered ? 'cursor-pointer hover:-translate-y-0.5 active:translate-y-0' : 'cursor-default'
                      }`}
                    >
                      <div className="flex items-center space-x-3 pr-2">
                        {/* Keyboard shortcut pill */}
                        {!isAnswered && (
                          <span className="flex h-5 w-5 items-center justify-center rounded bg-white/5 border border-white/10 text-[10px] font-bold text-gray-400 uppercase select-none">
                            {idx + 1}
                          </span>
                        )}
                        <span className="text-sm sm:text-base leading-tight">{option}</span>
                      </div>
                      {statusIcon}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Action Footer (Next Button) */}
          <div className="mt-8 flex flex-col justify-between items-center gap-4 sm:flex-row border-t border-white/5 pt-6">
            {/* Keyboard Hotkey Hint */}
            <div className="flex items-center space-x-1.5 text-xs text-gray-500">
              <Keyboard className="h-4 w-4" />
              <span>
                {!isAnswered 
                  ? 'Keyboard shortcuts: Press [1-4] to select answer' 
                  : 'Press [Space / Enter] to continue'}
              </span>
            </div>

            {isAnswered && (
              <button
                onClick={nextQuestion}
                className="w-full sm:w-auto flex items-center justify-center space-x-2 rounded-xl bg-brand-purple px-6 py-3 text-sm font-bold text-white transition-all hover:bg-brand-purple/90 shadow-lg shadow-brand-purple/25 animate-fade-in"
              >
                <span>
                  {quizState.currentQuestionIndex + 1 === quizState.questions.length ? 'Finish & View Results' : 'Next Question'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
