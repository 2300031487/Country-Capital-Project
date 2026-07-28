import React, { useState, useMemo } from 'react';
import { Search, ArrowUpDown, X, Globe, MapPin, Coins } from 'lucide-react';
import countriesData from '../data/countries.json';
import type { Country } from '../types';

export const StudyMode: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortAsc, setSortAsc] = useState(true);
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
  const [visibleCount, setVisibleCount] = useState(25);
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);

  const countries = countriesData as Country[];

  // Alphabet letters list for quick filters
  const alphabets = useMemo(() => {
    const letters = countries.map(c => c.alphabet);
    return Array.from(new Set(letters)).sort();
  }, [countries]);

  // Filter and Sort countries based on search and selected letter
  const filteredCountries = useMemo(() => {
    let result = countries.filter((c) => {
      const matchQuery = 
        c.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.capital.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.currency.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.currencyCode.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchLetter = selectedLetter ? c.alphabet === selectedLetter : true;

      return matchQuery && matchLetter;
    });

    result.sort((a, b) => {
      return sortAsc 
        ? a.country.localeCompare(b.country) 
        : b.country.localeCompare(a.country);
    });

    return result;
  }, [countries, searchQuery, selectedLetter, sortAsc]);

  // Reset page size when filters change
  React.useEffect(() => {
    setVisibleCount(25);
  }, [searchQuery, selectedLetter]);

  const visibleCountries = filteredCountries.slice(0, visibleCount);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 animate-slide-up">
      {/* Page Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="font-sans text-2xl font-black tracking-tight text-white sm:text-3xl">
            Sovereign Countries Study Directory
          </h1>
          <p className="mt-1 text-sm text-gray-400">
            Browse and search {filteredCountries.length} countries. Click on any country card for detail inspection.
          </p>
        </div>

        {/* Sort & Quick Controls */}
        <button
          onClick={() => setSortAsc(!sortAsc)}
          className="flex items-center justify-center space-x-2 rounded-xl border border-white/5 bg-card-bg px-4 py-2.5 text-sm font-semibold text-gray-300 transition-colors hover:border-brand-indigo/30 hover:bg-white/5 hover:text-white"
        >
          <ArrowUpDown className="h-4 w-4" />
          <span>Sort {sortAsc ? 'A - Z' : 'Z - A'}</span>
        </button>
      </div>

      {/* Search Input Card */}
      <div className="relative mb-6 rounded-2xl border border-white/5 bg-card-bg p-4 shadow-sm">
        <div className="relative">
          <Search className="absolute top-3.5 left-4 h-5 w-5 text-gray-500" />
          <input
            type="text"
            placeholder="Search by country, capital, currency name or currency code..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-white/5 bg-dark-bg py-3.5 pr-4 pl-12 text-sm text-white placeholder-gray-500 outline-none transition-all focus:border-brand-indigo/35 focus:ring-1 focus:ring-brand-indigo/35"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute right-4 top-3.5 text-gray-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>

      {/* Alphabet Fast Filter Pills */}
      <div className="mb-8 flex flex-wrap gap-1.5 pb-2">
        <button
          onClick={() => setSelectedLetter(null)}
          className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
            selectedLetter === null
              ? 'bg-brand-indigo text-white shadow-md shadow-brand-indigo/25'
              : 'bg-card-bg text-gray-400 hover:bg-white/5 hover:text-white border border-white/5'
          }`}
        >
          ALL
        </button>
        {alphabets.map((letter) => (
          <button
            key={letter}
            onClick={() => setSelectedLetter(letter)}
            className={`rounded-lg w-8 h-8 flex items-center justify-center text-xs font-bold transition-all ${
              selectedLetter === letter
                ? 'bg-brand-indigo text-white shadow-md shadow-brand-indigo/25'
                : 'bg-card-bg text-gray-400 hover:bg-white/5 hover:text-white border border-white/5'
            }`}
          >
            {letter}
          </button>
        ))}
      </div>

      {/* Grid of Countries */}
      {visibleCountries.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {visibleCountries.map((c) => (
            <div
              key={c.id}
              onClick={() => setSelectedCountry(c)}
              className="group cursor-pointer rounded-xl border border-white/5 bg-card-bg p-5 transition-all duration-300 hover:-translate-y-1 hover:border-brand-indigo/20 hover:bg-card-hover hover:shadow-lg hover:shadow-brand-indigo/[0.02]"
            >
              {/* Flag & Name */}
              <div className="flex items-center space-x-3 mb-4">
                <span className="text-3xl select-none" role="img" aria-label={`Flag of ${c.country}`}>
                  {c.flag}
                </span>
                <h3 className="font-sans text-base font-bold text-white group-hover:text-brand-indigo transition-colors truncate">
                  {c.country}
                </h3>
              </div>

              {/* Capital & Currency Info */}
              <div className="space-y-1.5 text-xs text-gray-400">
                <div className="flex items-center space-x-1.5">
                  <MapPin className="h-3.5 w-3.5 text-gray-500 shrink-0" />
                  <span>Capital: <strong className="text-gray-300 font-semibold">{c.capital}</strong></span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <Coins className="h-3.5 w-3.5 text-gray-500 shrink-0" />
                  <span className="truncate">
                    Currency: <strong className="text-gray-300 font-semibold">{c.currency} ({c.currencyCode})</strong>
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-white/5 bg-card-bg py-16 text-center">
          <Globe className="mx-auto h-12 w-12 text-gray-600 mb-3" />
          <p className="text-base text-gray-400">No countries match your search filters.</p>
          <button 
            onClick={() => { setSearchQuery(''); setSelectedLetter(null); }}
            className="mt-4 text-xs font-bold text-brand-indigo hover:underline"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Load More Button */}
      {filteredCountries.length > visibleCount && (
        <div className="mt-10 flex justify-center">
          <button
            onClick={() => setVisibleCount((prev) => prev + 25)}
            className="rounded-xl border border-white/5 bg-card-bg px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/5 hover:border-white/10 shadow-sm"
          >
            Load More Countries ({filteredCountries.length - visibleCount} remaining)
          </button>
        </div>
      )}

      {/* Country Detail Modal */}
      {selectedCountry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-bg/60 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-card-bg shadow-2xl animate-slide-up">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-white/5 p-4 bg-white/[0.01]">
              <span className="text-xs font-bold tracking-widest text-gray-500 uppercase">Country Details</span>
              <button 
                onClick={() => setSelectedCountry(null)}
                className="rounded-lg p-1.5 text-gray-400 hover:bg-white/5 hover:text-white transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 text-center">
              <div className="mb-4 text-7xl select-none">{selectedCountry.flag}</div>
              <h2 className="text-2xl font-black text-white mb-6">{selectedCountry.country}</h2>

              <div className="space-y-4 text-left">
                <div className="flex items-center justify-between rounded-lg bg-white/5 p-3.5 border border-white/[0.02]">
                  <div className="flex items-center space-x-2.5">
                    <MapPin className="h-5 w-5 text-brand-indigo" />
                    <span className="text-sm text-gray-400">Capital City</span>
                  </div>
                  <span className="text-base font-bold text-white">{selectedCountry.capital}</span>
                </div>

                <div className="flex items-center justify-between rounded-lg bg-white/5 p-3.5 border border-white/[0.02]">
                  <div className="flex items-center space-x-2.5">
                    <Coins className="h-5 w-5 text-brand-purple" />
                    <span className="text-sm text-gray-400">Currency</span>
                  </div>
                  <div className="text-right">
                    <span className="block text-base font-bold text-white leading-none">{selectedCountry.currency}</span>
                    <span className="text-xs font-semibold text-brand-purple">{selectedCountry.currencyCode}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-lg bg-white/5 p-3.5 border border-white/[0.02]">
                  <div className="flex items-center space-x-2.5">
                    <Globe className="h-5 w-5 text-brand-emerald" />
                    <span className="text-sm text-gray-400">Database Index</span>
                  </div>
                  <span className="text-sm font-semibold text-gray-300">
                    ID #{selectedCountry.id} (Letter: {selectedCountry.alphabet})
                  </span>
                </div>
              </div>

              <button
                onClick={() => setSelectedCountry(null)}
                className="mt-6 w-full rounded-xl bg-brand-indigo py-3 text-sm font-bold text-white transition-all hover:bg-brand-indigo/90 shadow-lg shadow-brand-indigo/25"
              >
                Close Details
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};
