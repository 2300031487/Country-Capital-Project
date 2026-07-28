import React from 'react';
import { BookOpen, HelpCircle, BarChart2, Flame, Award, Globe2 } from 'lucide-react';
import type { GameStats } from '../types';

interface HomeProps {
  setView: (view: 'home' | 'study' | 'test' | 'stats') => void;
  stats: GameStats;
}

export const Home: React.FC<HomeProps> = ({ setView, stats }) => {
  const masteryPercentage = Math.round((stats.masteredCountryIds.length / 195) * 100);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 animate-slide-up">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-white/5 bg-gradient-to-r from-brand-indigo/10 via-brand-purple/10 to-transparent p-6 sm:p-10 mb-8">
        <div className="relative z-10 max-w-2xl">
          <h1 className="font-sans text-3xl font-black tracking-tight text-white sm:text-5xl">
            Master the World with <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-indigo to-brand-purple">Geo Pro</span>
          </h1>
          <p className="mt-4 text-base text-gray-300 sm:text-lg leading-relaxed">
            The ultimate tool to memorize countries, capitals, and currencies. Interactive tables, personalized letter-based quizzes, and live performance tracking.
          </p>
        </div>
        <div className="absolute right-8 bottom-0 top-0 hidden lg:flex items-center w-48 h-48 opacity-10 select-none pointer-events-none self-center">
          <img src="/countrycapital_logo.png" className="w-full h-full object-contain filter brightness-200" alt="" />
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 mb-10">
        <div className="flex items-center space-x-4 rounded-xl border border-white/5 bg-card-bg p-5 shadow-sm">
          <div className="rounded-lg bg-brand-rose/10 p-3 text-brand-rose">
            <Flame className="h-6 w-6 fill-current" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-400">Current Streak</p>
            <p className="text-2xl font-bold text-white">{stats.currentStreak} {stats.currentStreak === 1 ? 'day' : 'days'}</p>
          </div>
        </div>

        <div className="flex items-center space-x-4 rounded-xl border border-white/5 bg-card-bg p-5 shadow-sm">
          <div className="rounded-lg bg-brand-indigo/10 p-3 text-brand-indigo">
            <Globe2 className="h-6 w-6" />
          </div>
          <div className="w-full pr-4">
            <p className="text-sm font-medium text-gray-400">Countries Mastered</p>
            <div className="flex items-baseline space-x-2">
              <span className="text-2xl font-bold text-white">{stats.masteredCountryIds.length}</span>
              <span className="text-xs text-gray-500">/ 195 ({masteryPercentage}%)</span>
            </div>
            <div className="mt-2 h-1.5 w-full rounded-full bg-white/5 overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-brand-indigo to-brand-purple rounded-full transition-all duration-500" 
                style={{ width: `${masteryPercentage}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-4 rounded-xl border border-white/5 bg-card-bg p-5 shadow-sm">
          <div className="rounded-lg bg-brand-emerald/10 p-3 text-brand-emerald">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-400">Average Accuracy</p>
            <p className="text-2xl font-bold text-white">{stats.accuracy}%</p>
          </div>
        </div>
      </div>

      {/* Mode Navigation Cards */}
      <h2 className="text-xl font-bold tracking-tight text-white mb-6">Choose a Mode</h2>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        {/* Study Mode */}
        <div 
          onClick={() => setView('study')}
          className="group cursor-pointer rounded-2xl border border-white/5 bg-card-bg p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand-indigo/30 hover:bg-brand-indigo/[0.02]"
        >
          <div className="mb-4 inline-block rounded-xl bg-brand-indigo/10 p-3.5 text-brand-indigo transition-transform group-hover:scale-110">
            <BookOpen className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-bold text-white group-hover:text-brand-indigo transition-colors">Study Mode</h3>
          <p className="mt-2 text-sm text-gray-400 leading-relaxed">
            Browse and search all sovereign countries. Filter and sort by capitals, currencies, or starting letter. Inspect interactive detail cards.
          </p>
          <div className="mt-4 flex items-center text-sm font-semibold text-brand-indigo opacity-0 group-hover:opacity-100 transition-opacity">
            Explore Countries &rarr;
          </div>
        </div>

        {/* Test Mode */}
        <div 
          onClick={() => setView('test')}
          className="group cursor-pointer rounded-2xl border border-white/5 bg-card-bg p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand-purple/30 hover:bg-brand-purple/[0.02]"
        >
          <div className="mb-4 inline-block rounded-xl bg-brand-purple/10 p-3.5 text-brand-purple transition-transform group-hover:scale-110">
            <HelpCircle className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-bold text-white group-hover:text-brand-purple transition-colors">Test Mode</h3>
          <p className="mt-2 text-sm text-gray-400 leading-relaxed">
            Quiz yourself! Target specific alphabets, configure questions size, and practice active recall. Includes keyboard hotkeys (1-4).
          </p>
          <div className="mt-4 flex items-center text-sm font-semibold text-brand-purple opacity-0 group-hover:opacity-100 transition-opacity">
            Start Quiz &rarr;
          </div>
        </div>

        {/* Statistics Mode */}
        <div 
          onClick={() => setView('stats')}
          className="group cursor-pointer rounded-2xl border border-white/5 bg-card-bg p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand-emerald/30 hover:bg-brand-emerald/[0.02]"
        >
          <div className="mb-4 inline-block rounded-xl bg-brand-emerald/10 p-3.5 text-brand-emerald transition-transform group-hover:scale-110">
            <BarChart2 className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-bold text-white group-hover:text-brand-emerald transition-colors">Statistics</h3>
          <p className="mt-2 text-sm text-gray-400 leading-relaxed">
            Review detailed metrics on your learning progress, check streak history, analyze performance, and reset statistics.
          </p>
          <div className="mt-4 flex items-center text-sm font-semibold text-brand-emerald opacity-0 group-hover:opacity-100 transition-opacity">
            View Analytics &rarr;
          </div>
        </div>
      </div>
    </div>
  );
};
