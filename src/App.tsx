import React, { useState, useEffect } from 'react';
import {
  fetchAllCountries,
  fetchExchangeRates,
  getFavoriteCountryCodes,
  saveFavoriteCountryCodes,
  searchCountries,
} from './services/countryService';
import { CountryData } from './types';
import { Header } from './components/Header';
import { SearchSection } from './components/SearchSection';
import { CountryDetailsCard } from './components/CountryDetailsCard';
import { CountryGridItem } from './components/CountryGridItem';
import { FavoritesList } from './components/FavoritesList';
import { CountryCompareModal } from './components/CountryCompareModal';
import { AIInsightModal } from './components/AIInsightModal';
import { Loader2, AlertCircle, RefreshCw } from 'lucide-react';

export default function App() {
  const [countries, setCountries] = useState<CountryData[]>([]);
  const [exchangeRates, setExchangeRates] = useState<{ [code: string]: number }>({});
  const [favoriteCodes, setFavoriteCodes] = useState<string[]>(getFavoriteCountryCodes);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('All');
  const [activeTab, setActiveTab] = useState<'explore' | 'favorites'>('explore');

  const [selectedCountry, setSelectedCountry] = useState<CountryData | null>(null);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [aiInsightCountry, setAiInsightCountry] = useState<CountryData | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string>('');

  // Initial load of countries & rates
  useEffect(() => {
    async function loadInitialData() {
      setIsLoading(true);
      try {
        const [cList, ratesData] = await Promise.all([
          fetchAllCountries(),
          fetchExchangeRates(),
        ]);

        setCountries(cList);
        setExchangeRates(ratesData);
        setLastUpdated(new Date().toLocaleTimeString());

        // Default selected country: USA or first in list
        const defaultCountry = cList.find((c) => c.cca3 === 'USA') || cList[0] || null;
        setSelectedCountry(defaultCountry);
      } catch (err) {
        console.error('Error initializing app data:', err);
      } finally {
        setIsLoading(false);
      }
    }

    loadInitialData();
  }, []);

  // Save favorites to localStorage whenever state changes
  useEffect(() => {
    saveFavoriteCountryCodes(favoriteCodes);
  }, [favoriteCodes]);

  // Refresh Exchange Rates manually
  const handleRefreshRates = async () => {
    setIsRefreshing(true);
    try {
      const freshRates = await fetchExchangeRates();
      setExchangeRates(freshRates);
      setLastUpdated(new Date().toLocaleTimeString());
    } catch (err) {
      console.error('Failed to sync rates:', err);
    } finally {
      setIsRefreshing(false);
    }
  };

  // Toggle Favorite Status
  const handleToggleFavorite = (country: CountryData, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const code = country.cca3;
    if (favoriteCodes.includes(code)) {
      setFavoriteCodes(favoriteCodes.filter((c) => c !== code));
    } else {
      setFavoriteCodes([...favoriteCodes, code]);
    }
  };

  const handleClearAllFavorites = () => {
    if (window.confirm('Are you sure you want to clear all saved favorite countries?')) {
      setFavoriteCodes([]);
    }
  };

  // Random Country Picker
  const handleRandomCountry = () => {
    if (countries.length === 0) return;
    const randomIndex = Math.floor(Math.random() * countries.length);
    const randomC = countries[randomIndex];
    setSelectedCountry(randomC);
    setActiveTab('explore');
    // Scroll smoothly to details card
    window.scrollTo({ top: 120, behavior: 'smooth' });
  };

  // Filter countries list by region and search query
  const filteredByRegion = selectedRegion === 'All'
    ? countries
    : countries.filter((c) => c.region.toLowerCase() === selectedRegion.toLowerCase());

  const searchResults = searchCountries(filteredByRegion, searchQuery);

  const favoriteCountriesList = countries.filter((c) => favoriteCodes.includes(c.cca3));

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-blue-500 selection:text-white">
      {/* Top Header */}
      <Header
        favoriteCount={favoriteCodes.length}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenCompare={() => setIsCompareOpen(true)}
        onRefreshData={handleRefreshRates}
        isRefreshing={isRefreshing}
        lastUpdated={lastUpdated}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {isLoading ? (
          <div className="py-24 text-center space-y-4">
            <Loader2 className="w-10 h-10 text-blue-500 animate-spin mx-auto" />
            <h3 className="text-lg font-bold text-white">Loading World Country Database & Live Exchange Rates...</h3>
            <p className="text-xs text-slate-400">Fetching dial codes, timezones, official languages, and currency rates.</p>
          </div>
        ) : (
          <>
            {/* SEARCH & FILTERS SECTION */}
            <SearchSection
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              selectedRegion={selectedRegion}
              setSelectedRegion={setSelectedRegion}
              onSelectCountry={(country) => {
                setSelectedCountry(country);
                setActiveTab('explore');
              }}
              onRandomCountry={handleRandomCountry}
              countries={countries}
              totalResults={searchResults.length}
            />

            {/* TAB VIEW: EXPLORE vs FAVORITES */}
            {activeTab === 'explore' ? (
              <div className="space-y-8">
                {/* Active Highlighted Country Details Card */}
                {selectedCountry && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-400 font-medium px-2">
                      <span>Selected Country Details</span>
                      <span>Click any card below to switch details view</span>
                    </div>
                    <CountryDetailsCard
                      country={selectedCountry}
                      exchangeRates={exchangeRates}
                      isFavorite={favoriteCodes.includes(selectedCountry.cca3)}
                      onToggleFavorite={handleToggleFavorite}
                      onOpenAiInsight={(c) => setAiInsightCountry(c)}
                      isLoadingRates={isRefreshing}
                    />
                  </div>
                )}

                {/* Country Catalog Grid */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      <span>Country Directory</span>
                      <span className="text-xs font-mono font-medium bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full">
                        {searchResults.length}
                      </span>
                    </h3>
                  </div>

                  {searchResults.length === 0 ? (
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-3">
                      <AlertCircle className="w-8 h-8 text-amber-400 mx-auto" />
                      <h4 className="text-base font-bold text-white">No countries found for "{searchQuery}"</h4>
                      <p className="text-xs text-slate-400">Try adjusting your search term or region filter.</p>
                      <button
                        onClick={() => {
                          setSearchQuery('');
                          setSelectedRegion('All');
                        }}
                        className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-blue-400"
                      >
                        Reset Filters
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {searchResults.map((c) => (
                        <CountryGridItem
                          key={c.cca3}
                          country={c}
                          exchangeRates={exchangeRates}
                          isFavorite={favoriteCodes.includes(c.cca3)}
                          isSelected={selectedCountry?.cca3 === c.cca3}
                          onSelect={(country) => {
                            setSelectedCountry(country);
                            window.scrollTo({ top: 120, behavior: 'smooth' });
                          }}
                          onToggleFavorite={handleToggleFavorite}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* SAVED FAVORITES VIEW */
              <FavoritesList
                favoriteCountries={favoriteCountriesList}
                exchangeRates={exchangeRates}
                selectedCountryCode={selectedCountry?.cca3}
                onSelectCountry={(country) => {
                  setSelectedCountry(country);
                  setActiveTab('explore');
                  window.scrollTo({ top: 120, behavior: 'smooth' });
                }}
                onToggleFavorite={handleToggleFavorite}
                onClearAllFavorites={handleClearAllFavorites}
                onOpenCompare={() => setIsCompareOpen(true)}
                onGoExplore={() => setActiveTab('explore')}
              />
            )}
          </>
        )}
      </main>

      {/* Country Comparison Drawer/Modal */}
      <CountryCompareModal
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        allCountries={countries}
        favoriteCountries={favoriteCountriesList}
        exchangeRates={exchangeRates}
      />

      {/* AI Travel & Cultural Brief Modal */}
      <AIInsightModal
        country={aiInsightCountry}
        isOpen={!!aiInsightCountry}
        onClose={() => setAiInsightCountry(null)}
      />

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            Global Country Finder • Built with React 19, Express & Tailwind CSS
          </div>
          <div className="text-slate-400">
            Real-Time UTC Clock • Live USD Exchange Rates • Dial Codes
          </div>
        </div>
      </footer>
    </div>
  );
}
