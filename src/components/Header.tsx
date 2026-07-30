import React from 'react';
import { Globe, Star, Scale, Sparkles, RefreshCw } from 'lucide-react';

interface HeaderProps {
  favoriteCount: number;
  activeTab: 'explore' | 'favorites';
  setActiveTab: (tab: 'explore' | 'favorites') => void;
  onOpenCompare: () => void;
  onRefreshData: () => void;
  isRefreshing: boolean;
  lastUpdated?: string;
}

export const Header: React.FC<HeaderProps> = ({
  favoriteCount,
  activeTab,
  setActiveTab,
  onOpenCompare,
  onRefreshData,
  isRefreshing,
  lastUpdated,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Logo & Title */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('explore')}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-md shadow-blue-500/20">
            <Globe className="w-5 h-5 text-white animate-spin-slow" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
              Global Country Finder
            </h1>
            <p className="text-xs text-slate-400 hidden sm:block">
              Dial Codes • Local Time • Languages • USD Live Rates
            </p>
          </div>
        </div>

        {/* Action Controls & Navigation */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Refresh Rates Button */}
          <button
            onClick={onRefreshData}
            disabled={isRefreshing}
            title={lastUpdated ? `Last updated: ${lastUpdated}` : 'Refresh USD exchange rates'}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all border border-slate-700/60 disabled:opacity-50 flex items-center gap-1.5 text-xs font-medium"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-blue-400' : ''}`} />
            <span className="hidden md:inline">Sync Rates</span>
          </button>

          {/* Comparison Matrix Button */}
          <button
            onClick={onOpenCompare}
            className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-medium transition-all border border-slate-700/60 flex items-center gap-1.5"
            title="Compare countries side-by-side"
          >
            <Scale className="w-3.5 h-3.5 text-indigo-400" />
            <span className="hidden sm:inline">Compare</span>
          </button>

          {/* Tab Switcher: All Countries vs Favorites */}
          <div className="flex bg-slate-800/80 p-1 rounded-xl border border-slate-700/60">
            <button
              onClick={() => setActiveTab('explore')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'explore'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Explore
            </button>
            <button
              onClick={() => setActiveTab('favorites')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'favorites'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${activeTab === 'favorites' ? 'fill-slate-950' : 'text-amber-400'}`} />
              <span>Saved</span>
              {favoriteCount > 0 && (
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                  activeTab === 'favorites' ? 'bg-slate-950 text-amber-400' : 'bg-amber-400/20 text-amber-300'
                }`}>
                  {favoriteCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
