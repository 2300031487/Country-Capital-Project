import React from 'react';
import { BookOpen, Trophy, BarChart2, Flame, HelpCircle } from 'lucide-react';

interface NavbarProps {
  currentView: 'home' | 'study' | 'test' | 'stats';
  setView: (view: 'home' | 'study' | 'test' | 'stats') => void;
  streak: number;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, setView, streak }) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/5 bg-dark-bg/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <div 
          className="flex cursor-pointer items-center space-x-2 transition-transform hover:scale-105"
          onClick={() => setView('home')}
        >
          <img 
            src="/countrycapital_logo.png" 
            className="h-8 w-8 object-contain rounded-lg shadow-sm" 
            alt="Geo Pro Logo" 
          />
          <span className="font-sans text-xl font-black tracking-tight text-white sm:text-2xl">
            Geo <span className="text-brand-indigo font-bold">Pro</span>
          </span>
        </div>

        {/* Navigation - Middle */}
        <nav className="flex space-x-1 sm:space-x-2">
          <button
            onClick={() => setView('study')}
            className={`flex items-center space-x-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-all duration-200 ${
              currentView === 'study'
                ? 'bg-brand-indigo/15 text-brand-indigo font-semibold'
                : 'text-gray-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span className="hidden sm:inline">Study</span>
          </button>
          <button
            onClick={() => setView('test')}
            className={`flex items-center space-x-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-all duration-200 ${
              currentView === 'test'
                ? 'bg-brand-purple/15 text-brand-purple font-semibold'
                : 'text-gray-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <HelpCircle className="h-4 w-4" />
            <span className="hidden sm:inline">Test</span>
          </button>
          <button
            onClick={() => setView('stats')}
            className={`flex items-center space-x-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-all duration-200 ${
              currentView === 'stats'
                ? 'bg-brand-emerald/15 text-brand-emerald font-semibold'
                : 'text-gray-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <BarChart2 className="h-4 w-4" />
            <span className="hidden sm:inline">Statistics</span>
          </button>
        </nav>

        {/* Streak & User info - Right */}
        <div className="flex items-center space-x-3">
          {streak > 0 && (
            <div 
              className="flex items-center space-x-1 rounded-full bg-brand-rose/10 px-3 py-1 text-xs sm:text-sm font-bold text-brand-rose border border-brand-rose/20 shadow-md shadow-brand-rose/5 animate-pulse"
              title="Current daily streak!"
            >
              <Flame className="h-4 w-4 fill-current" />
              <span>{streak} {streak === 1 ? 'Day' : 'Days'}</span>
            </div>
          )}
          <div 
            onClick={() => setView('home')}
            className="flex h-9 w-9 items-center justify-between rounded-full bg-white/5 border border-white/10 hover:bg-white/10 cursor-pointer justify-center transition-colors"
          >
            <Trophy className="h-4.5 w-4.5 text-yellow-500" />
          </div>
        </div>
      </div>
    </header>
  );
};
