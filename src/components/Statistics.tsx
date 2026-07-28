import React from 'react';
import { Flame, Award, HelpCircle, CheckSquare, Trash2 } from 'lucide-react';
import type { GameStats, Country } from '../types';
import countriesData from '../data/countries.json';

interface StatisticsProps {
  stats: GameStats;
  onResetStats: () => void;
}

export const Statistics: React.FC<StatisticsProps> = ({ stats, onResetStats }) => {
  const countries = countriesData as Country[];
  const masteredCount = stats.masteredCountryIds.length;
  const masteryPercentage = Math.round((masteredCount / countries.length) * 100);

  const confirmReset = () => {
    if (window.confirm('Are you sure you want to reset all your statistics and learning progress? This action cannot be undone.')) {
      onResetStats();
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 animate-slide-up">
      {/* Page Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="font-sans text-2xl font-black tracking-tight text-white sm:text-3xl">
            Learning Analytics & progress
          </h1>
          <p className="mt-1 text-sm text-gray-400">
            Track your performance, review streaks, and inspect overall database mastery.
          </p>
        </div>

        {/* Clear Stats CTA */}
        <button
          onClick={confirmReset}
          className="flex items-center justify-center space-x-2 rounded-xl border border-brand-rose/20 bg-brand-rose/5 px-4 py-2.5 text-sm font-semibold text-brand-rose transition-colors hover:bg-brand-rose/10 hover:border-brand-rose/30 cursor-pointer"
        >
          <Trash2 className="h-4 w-4" />
          <span>Reset All Progress</span>
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5 mb-10">
        {/* Total Quizzes */}
        <div className="rounded-xl border border-white/5 bg-card-bg p-5 flex flex-col justify-between">
          <div className="rounded-lg bg-brand-purple/10 p-2.5 text-brand-purple w-fit mb-4">
            <HelpCircle className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-2xl font-black text-white">{stats.totalQuizzes}</span>
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Quizzes Taken</span>
          </div>
        </div>

        {/* Accuracy */}
        <div className="rounded-xl border border-white/5 bg-card-bg p-5 flex flex-col justify-between">
          <div className="rounded-lg bg-brand-emerald/10 p-2.5 text-brand-emerald w-fit mb-4">
            <Award className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-2xl font-black text-white">{stats.accuracy}%</span>
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Average Accuracy</span>
          </div>
        </div>

        {/* Best Score */}
        <div className="rounded-xl border border-white/5 bg-card-bg p-5 flex flex-col justify-between">
          <div className="rounded-lg bg-yellow-500/10 p-2.5 text-yellow-500 w-fit mb-4">
            <Award className="h-5 w-5 fill-current" />
          </div>
          <div>
            <span className="block text-2xl font-black text-white">{stats.bestScore}%</span>
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Best Score</span>
          </div>
        </div>

        {/* Current Streak */}
        <div className="rounded-xl border border-white/5 bg-card-bg p-5 flex flex-col justify-between">
          <div className="rounded-lg bg-brand-rose/10 p-2.5 text-brand-rose w-fit mb-4">
            <Flame className="h-5 w-5 fill-current" />
          </div>
          <div>
            <span className="block text-2xl font-black text-white">
              {stats.currentStreak} {stats.currentStreak === 1 ? 'Day' : 'Days'}
            </span>
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Active Streak</span>
          </div>
        </div>

        {/* Total Countries Mastered */}
        <div className="rounded-xl border border-white/5 bg-card-bg p-5 flex flex-col justify-between">
          <div className="rounded-lg bg-brand-indigo/10 p-2.5 text-brand-indigo w-fit mb-4">
            <CheckSquare className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-2xl font-black text-white">
              {masteredCount} <span className="text-xs font-semibold text-gray-500">/ 195</span>
            </span>
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Mastery ({masteryPercentage}%)</span>
          </div>
        </div>
      </div>

      {/* Database Mastery Overview */}
      <div className="rounded-2xl border border-white/5 bg-card-bg p-6 sm:p-8">
        <h2 className="text-xl font-bold tracking-tight text-white mb-2">Mastery Map</h2>
        <p className="text-sm text-gray-400 mb-6">
          Sovereign country list marked by mastery. Mastered countries (answered correctly in a quiz) are fully colored; others remain semi-transparent.
        </p>

        {/* Grid of countries flags */}
        <div className="grid grid-cols-6 gap-2 sm:grid-cols-10 md:grid-cols-12 lg:grid-cols-16">
          {countries.map((c) => {
            const isMastered = stats.masteredCountryIds.includes(c.id);

            return (
              <div
                key={c.id}
                title={`${c.country} (${isMastered ? 'Mastered' : 'Not Mastered Yet'})`}
                className={`relative flex flex-col items-center justify-center p-3 rounded-lg border transition-all ${
                  isMastered
                    ? 'bg-brand-indigo/10 border-brand-indigo/25 text-white scale-100'
                    : 'bg-dark-bg/40 border-white/5 opacity-20 hover:opacity-40 hover:scale-105'
                }`}
              >
                <span className="text-3xl select-none">{c.flag}</span>
                <span className="block text-[8px] font-bold text-gray-400 mt-1 truncate max-w-full">
                  {c.country}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
