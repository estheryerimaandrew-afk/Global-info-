import React, { useRef, useEffect } from 'react';
import { Search, X, Shuffle, Filter, MapPin } from 'lucide-react';
import { CountryData } from '../types';

interface SearchSectionProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedRegion: string;
  setSelectedRegion: (region: string) => void;
  onSelectCountry: (country: CountryData) => void;
  onRandomCountry: () => void;
  countries: CountryData[];
  totalResults: number;
}

const REGIONS = ['All', 'Africa', 'Americas', 'Asia', 'Europe', 'Oceania'];

const POPULAR_COUNTRIES = [
  { name: 'United States', code: 'USA', flag: '🇺🇸' },
  { name: 'United Kingdom', code: 'GBR', flag: '🇬🇧' },
  { name: 'Japan', code: 'JPN', flag: '🇯🇵' },
  { name: 'France', code: 'FRA', flag: '🇫🇷' },
  { name: 'Germany', code: 'DEU', flag: '🇩🇪' },
  { name: 'India', code: 'IND', flag: '🇮🇳' },
  { name: 'Nigeria', code: 'NGA', flag: '🇳🇬' },
  { name: 'Brazil', code: 'BRA', flag: '🇧🇷' },
  { name: 'UAE', code: 'ARE', flag: '🇦🇪' },
  { name: 'South Korea', code: 'KOR', flag: '🇰🇷' },
];

export const SearchSection: React.FC<SearchSectionProps> = ({
  searchQuery,
  setSearchQuery,
  selectedRegion,
  setSelectedRegion,
  onSelectCountry,
  onRandomCountry,
  countries,
  totalResults,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus search input when pressing '/'
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement !== inputRef.current) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="space-y-4">
      {/* Search Input Box */}
      <div className="relative max-w-2xl mx-auto">
        <div className="relative flex items-center shadow-lg rounded-2xl overflow-hidden border border-slate-700/80 bg-slate-900/90 focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/20 transition-all">
          <div className="pl-4 pr-2 text-slate-400">
            <Search className="w-5 h-5 text-blue-400" />
          </div>
          <input
            ref={inputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Type country name, code (e.g. US, +44), capital, or currency..."
            className="w-full py-4 pr-12 text-slate-100 placeholder-slate-400 bg-transparent text-sm sm:text-base focus:outline-none"
          />

          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="p-2 mr-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
              title="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          <div className="hidden sm:flex items-center gap-1 pr-4 text-xs font-mono text-slate-400 bg-slate-800/60 px-2.5 py-1 rounded-lg mr-3 border border-slate-700/40">
            <span>/</span>
          </div>
        </div>

        {/* Surprise Me / Random Button */}
        <div className="absolute right-0 top-full mt-2 flex justify-end">
          <button
            onClick={onRandomCountry}
            className="px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-800/90 hover:bg-slate-700/90 rounded-xl border border-slate-700/80 shadow-sm flex items-center gap-1.5 transition-all"
          >
            <Shuffle className="w-3.5 h-3.5 text-amber-400 animate-bounce" />
            <span>Random Country</span>
          </button>
        </div>
      </div>

      {/* Region Category Filters */}
      <div className="flex items-center justify-center gap-1.5 flex-wrap pt-2">
        <span className="text-xs text-slate-400 flex items-center gap-1 mr-1">
          <Filter className="w-3.5 h-3.5 text-slate-400" /> Region:
        </span>
        {REGIONS.map((region) => (
          <button
            key={region}
            onClick={() => setSelectedRegion(region)}
            className={`px-3 py-1 rounded-xl text-xs font-medium transition-all ${
              selectedRegion === region
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700/50'
            }`}
          >
            {region}
          </button>
        ))}
      </div>

      {/* Quick Access Popular Country Chips */}
      <div className="pt-2 flex flex-wrap items-center justify-center gap-1.5 max-w-3xl mx-auto">
        <span className="text-xs text-slate-400 flex items-center gap-1 mr-1">
          <MapPin className="w-3 h-3 text-indigo-400" /> Quick select:
        </span>
        {POPULAR_COUNTRIES.map((item) => {
          const matched = countries.find((c) => c.cca3 === item.code);
          return (
            <button
              key={item.code}
              onClick={() => {
                if (matched) {
                  onSelectCountry(matched);
                } else {
                  setSearchQuery(item.name);
                }
              }}
              className="px-2.5 py-1 rounded-lg text-xs bg-slate-800/60 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700/60 flex items-center gap-1.5 transition-all hover:scale-105"
            >
              <span>{item.flag}</span>
              <span>{item.name}</span>
            </button>
          );
        })}
      </div>

      {/* Total Search Results Count */}
      <div className="text-center text-xs text-slate-400">
        Showing <span className="font-semibold text-slate-200">{totalResults}</span> {totalResults === 1 ? 'country' : 'countries'}
        {selectedRegion !== 'All' && <span> in <strong className="text-blue-400">{selectedRegion}</strong></span>}
        {searchQuery && <span> matching "<strong className="text-amber-400">{searchQuery}</strong>"</span>}
      </div>
    </div>
  );
};
