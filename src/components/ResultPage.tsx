import React from 'react';
import { Award, RefreshCw, Home, CheckCircle, XCircle, BookOpen } from 'lucide-react';
import type { QuizQuestion } from '../types';

interface ResultPageProps {
  questions: QuizQuestion[];
  alphabet: string;
  countSetting: number | 'all';
  onRetry: () => void;
  onGoHome: () => void;
  setView: (view: 'home' | 'study' | 'test' | 'stats') => void;
}

export const ResultPage: React.FC<ResultPageProps> = ({
  questions,
  alphabet,
  countSetting,
  onRetry,
  onGoHome,
  setView
}) => {
  // Statistics computations
  const totalQuestions = questions.length;
  const correctCount = questions.filter(q => q.isCorrect).length;
  const wrongCount = totalQuestions - correctCount;
  const accuracy = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  
  // Filter incorrect questions
  const incorrectQuestions = questions.filter(q => !q.isCorrect);

  // Grade evaluation messages
  let message = 'Keep practicing!';
  let colorClass = 'text-brand-rose';
  if (accuracy === 100) {
    message = 'Perfect Score! You are a Geography Legend!';
    colorClass = 'text-yellow-500';
  } else if (accuracy >= 80) {
    message = 'Outstanding Job! Incredible memory!';
    colorClass = 'text-brand-emerald';
  } else if (accuracy >= 50) {
    message = 'Good effort! You are getting better!';
    colorClass = 'text-brand-purple';
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8 animate-slide-up">
      {/* Score Summary Card */}
      <div className="rounded-2xl border border-white/5 bg-card-bg p-8 sm:p-10 shadow-xl text-center mb-8">
        <div className="mb-4 inline-block rounded-full bg-brand-purple/10 p-5 text-brand-purple">
          <Award className="h-12 w-12" />
        </div>
        <h1 className="font-sans text-3xl font-black text-white sm:text-4xl">Quiz Results</h1>
        <p className="mt-2 text-sm text-gray-400">
          Alphabet: <strong className="text-white">{alphabet}</strong> &bull; Mode: <strong className="text-white">{countSetting === 'all' ? 'All' : `${countSetting} Qs`}</strong> &bull; Size: <strong className="text-white">{totalQuestions}</strong>
        </p>

        {/* Big Accuracy Metric */}
        <div className="my-8">
          <span className="block text-6xl font-black tracking-tight text-white mb-2">{accuracy}%</span>
          <span className={`text-sm font-extrabold uppercase tracking-wider ${colorClass}`}>{message}</span>
        </div>

        {/* Detailed counts */}
        <div className="grid grid-cols-3 gap-4 border-t border-b border-white/5 py-5 mb-8">
          <div>
            <span className="block text-2xl font-bold text-white">{correctCount}</span>
            <span className="text-xs font-semibold text-gray-500 uppercase">Correct</span>
          </div>
          <div>
            <span className="block text-2xl font-bold text-white">{wrongCount}</span>
            <span className="text-xs font-semibold text-gray-500 uppercase">Wrong</span>
          </div>
          <div>
            <span className="block text-2xl font-bold text-white">{totalQuestions}</span>
            <span className="text-xs font-semibold text-gray-500 uppercase">Total</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-4 sm:flex-row">
          <button
            onClick={onRetry}
            className="flex-1 flex items-center justify-center space-x-2 rounded-xl bg-brand-purple py-3.5 text-sm font-bold text-white transition-all hover:bg-brand-purple/90 shadow-lg shadow-brand-purple/20 cursor-pointer"
          >
            <RefreshCw className="h-4.5 w-4.5" />
            <span>Try Again</span>
          </button>
          
          <button
            onClick={() => setView('study')}
            className="flex-1 flex items-center justify-center space-x-2 rounded-xl bg-white/5 border border-white/5 py-3.5 text-sm font-bold text-gray-300 transition-all hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <BookOpen className="h-4.5 w-4.5" />
            <span>Review Directory</span>
          </button>

          <button
            onClick={onGoHome}
            className="flex-1 flex items-center justify-center space-x-2 rounded-xl bg-white/5 border border-white/5 py-3.5 text-sm font-bold text-gray-300 transition-all hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <Home className="h-4.5 w-4.5" />
            <span>Back to Home</span>
          </button>
        </div>
      </div>

      {/* Incorrect Answers Review Section */}
      {incorrectQuestions.length > 0 ? (
        <div className="animate-slide-up">
          <h2 className="text-xl font-bold tracking-tight text-white mb-4 flex items-center space-x-2">
            <span className="text-brand-rose">Review Errors</span>
            <span className="text-xs font-bold bg-brand-rose/10 text-brand-rose px-2.5 py-0.5 rounded-full">
              {incorrectQuestions.length} Incorrect
            </span>
          </h2>

          <div className="space-y-4">
            {incorrectQuestions.map((q, idx) => (
              <div 
                key={idx} 
                className="rounded-xl border border-white/5 bg-card-bg p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                {/* Question Info */}
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl select-none">{q.country.flag}</span>
                    <strong className="text-white font-bold">{q.country.country}</strong>
                  </div>
                  <p className="text-sm font-medium text-gray-400 leading-tight">
                    {q.questionText}
                  </p>
                </div>

                {/* Answers Breakdown */}
                <div className="flex items-center space-x-6 shrink-0 md:text-right">
                  {/* User Answer */}
                  <div>
                    <span className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Your Answer</span>
                    <span className="flex items-center gap-1.5 text-brand-rose text-sm font-bold bg-brand-rose/5 border border-brand-rose/15 rounded-lg px-3 py-1">
                      <XCircle className="h-4 w-4 shrink-0" />
                      <span>{q.userAnswer || 'None'}</span>
                    </span>
                  </div>

                  {/* Correct Answer */}
                  <div>
                    <span className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Correct Answer</span>
                    <span className="flex items-center gap-1.5 text-brand-emerald text-sm font-bold bg-brand-emerald/5 border border-brand-emerald/15 rounded-lg px-3 py-1">
                      <CheckCircle className="h-4 w-4 shrink-0" />
                      <span>{q.correctAnswer}</span>
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-brand-emerald/10 bg-brand-emerald/[0.02] p-6 text-center text-brand-emerald">
          <CheckCircle className="mx-auto h-10 w-10 mb-2" />
          <p className="font-bold text-base">Incredible job! Zero errors on this quiz.</p>
        </div>
      )}
    </div>
  );
};
