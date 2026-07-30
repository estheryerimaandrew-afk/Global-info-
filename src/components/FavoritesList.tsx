import React, { useState } from 'react';
import { Star, Search, Trash2, Scale, ArrowRight, Sparkles } from 'lucide-react';
import { CountryData } from '../types';
import { CountryGridItem } from './CountryGridItem';

interface FavoritesListProps {
  favoriteCountries: CountryData[];
  exchangeRates: { [code: string]: number };
  selectedCountryCode?: string;
  onSelectCountry: (country: CountryData) => void;
  onToggleFavorite: (country: CountryData, e: React.MouseEvent) => void;
  onClearAllFavorites: () => void;
  onOpenCompare: () => void;
  onGoExplore: () => void;
}

export const FavoritesList: React.FC<FavoritesListProps> = ({
  favoriteCountries,
  exchangeRates,
  selectedCountryCode,
  onSelectCountry,
  onToggleFavorite,
  onClearAllFavorites,
  onOpenCompare,
  onGoExplore,
}) => {
  const [filterQuery, setFilterQuery] = useState('');

  const filteredFavorites = favoriteCountries.filter((c) =>
    c.name.common.toLowerCase().includes(filterQuery.toLowerCase()) ||
    c.name.official.toLowerCase().includes(filterQuery.toLowerCase()) ||
    c.cca3.toLowerCase().includes(filterQuery.toLowerCase()) ||
    c.dialCode.includes(filterQuery)
  );

  if (favoriteCountries.length === 0) {
    return (
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-8 sm:p-12 text-center max-w-xl mx-auto shadow-xl">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mx-auto mb-4">
          <Star className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-white mb-2">No Favorite Countries Yet</h3>
        <p className="text-sm text-slate-400 mb-6">
          Mark countries as favorite by clicking the star icon on any country card to quickly access dial codes, local times, and USD exchange rates!
        </p>
        <button
          onClick={onGoExplore}
          className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-lg shadow-blue-500/20 inline-flex items-center gap-2 transition-all"
        >
          <span>Explore World Countries</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900 p-6 rounded-2xl border border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
            <h2 className="text-xl font-bold text-white">Saved Favorite Countries</h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-400/20 text-amber-300">
              {favoriteCountries.length}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Your saved list for quick dial code, timezone clock, and USD exchange rate tracking.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {favoriteCountries.length >= 2 && (
            <button
              onClick={onOpenCompare}
              className="px-3.5 py-2 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-xs font-semibold flex items-center gap-1.5 transition-all"
            >
              <Scale className="w-4 h-4 text-indigo-400" />
              <span>Compare Favorites</span>
            </button>
          )}

          <button
            onClick={onClearAllFavorites}
            className="px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-semibold flex items-center gap-1.5 transition-all"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear All</span>
          </button>
        </div>
      </div>

      {/* Quick Search Filter for Favorites */}
      {favoriteCountries.length > 3 && (
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder="Filter favorites..."
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:border-amber-500"
          />
        </div>
      )}

      {/* Grid of Saved Favorites */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filteredFavorites.map((country) => (
          <CountryGridItem
            key={country.cca3}
            country={country}
            exchangeRates={exchangeRates}
            isFavorite={true}
            isSelected={selectedCountryCode === country.cca3}
            onSelect={onSelectCountry}
            onToggleFavorite={onToggleFavorite}
          />
        ))}
      </div>
    </div>
  );
};
