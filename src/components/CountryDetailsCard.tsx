import React, { useState, useEffect } from 'react';
import {
  PhoneCall,
  Clock,
  Sun,
  Moon,
  Globe2,
  DollarSign,
  Star,
  Languages,
  Copy,
  Check,
  MapPin,
  Sparkles,
  ArrowRightLeft,
  Users,
  Building,
  ExternalLink,
} from 'lucide-react';
import { CountryData, CountryInsight } from '../types';
import { getLocalTimeForTimezone } from '../utils/timeUtils';

interface CountryDetailsCardProps {
  country: CountryData;
  exchangeRates: { [code: string]: number };
  isFavorite: boolean;
  onToggleFavorite: (country: CountryData) => void;
  onOpenAiInsight: (country: CountryData) => void;
  isLoadingRates?: boolean;
}

export const CountryDetailsCard: React.FC<CountryDetailsCardProps> = ({
  country,
  exchangeRates,
  isFavorite,
  onToggleFavorite,
  onOpenAiInsight,
  isLoadingRates,
}) => {
  const [copiedDialCode, setCopiedDialCode] = useState(false);
  const [calcUsdAmount, setCalcUsdAmount] = useState<number | string>(100);
  const [calcLocalAmount, setCalcLocalAmount] = useState<number | string>('');

  // Live real-time clock state updating every second
  const [localTimeDetails, setLocalTimeDetails] = useState(() =>
    getLocalTimeForTimezone(country.timezones)
  );

  useEffect(() => {
    // Update local time every second
    const interval = setInterval(() => {
      setLocalTimeDetails(getLocalTimeForTimezone(country.timezones));
    }, 1000);
    return () => clearInterval(interval);
  }, [country.timezones]);

  // Determine Primary Currency and Exchange Rate against USD
  const currencyKeys = Object.keys(country.currencies);
  const primaryCurrencyCode = currencyKeys[0] || 'USD';
  const primaryCurrencyInfo = country.currencies[primaryCurrencyCode] || {
    name: 'US Dollar',
    symbol: '$',
  };

  const usdRate = exchangeRates[primaryCurrencyCode] || (primaryCurrencyCode === 'USD' ? 1 : 0);
  const inverseRate = usdRate > 0 ? 1 / usdRate : 0;

  // Sync calculator when currency rate or default USD changes
  useEffect(() => {
    if (usdRate > 0) {
      const usdNum = typeof calcUsdAmount === 'number' ? calcUsdAmount : parseFloat(calcUsdAmount as string) || 0;
      setCalcLocalAmount((usdNum * usdRate).toFixed(2));
    }
  }, [usdRate, country.cca3]);

  const handleUsdChange = (val: string) => {
    setCalcUsdAmount(val);
    const num = parseFloat(val);
    if (!isNaN(num) && usdRate > 0) {
      setCalcLocalAmount((num * usdRate).toFixed(2));
    } else {
      setCalcLocalAmount('');
    }
  };

  const handleLocalChange = (val: string) => {
    setCalcLocalAmount(val);
    const num = parseFloat(val);
    if (!isNaN(num) && usdRate > 0) {
      setCalcUsdAmount((num / usdRate).toFixed(2));
    } else {
      setCalcUsdAmount('');
    }
  };

  const copyDialCode = () => {
    if (country.dialCode) {
      navigator.clipboard.writeText(country.dialCode);
      setCopiedDialCode(true);
      setTimeout(() => setCopiedDialCode(false), 2000);
    }
  };

  const mapUrl = country.latlng && country.latlng.length === 2
    ? `https://maps.google.com/?q=${country.latlng[0]},${country.latlng[1]}`
    : `https://maps.google.com/?q=${encodeURIComponent(country.name.common)}`;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl transition-all">
      {/* Top Banner with Flag, Favorite Button, AI Insights Trigger */}
      <div className="relative bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 p-6 sm:p-8 border-b border-slate-800">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          {/* Flag & Names */}
          <div className="flex items-center gap-5">
            {/* Country Flag Image */}
            <div className="relative group flex-shrink-0">
              <img
                src={country.flagPng}
                alt={`${country.name.common} flag`}
                className="w-20 h-14 sm:w-24 sm:h-16 object-cover rounded-xl shadow-lg border border-slate-700/80 group-hover:scale-105 transition-transform"
                onError={(e) => {
                  // Fallback to emoji
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
              <span className="text-4xl absolute -bottom-2 -right-2 drop-shadow-md">
                {country.flag}
              </span>
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  {country.name.common}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  {country.cca3} ({country.cca2})
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-400 mt-1 italic">
                {country.name.official !== country.name.common ? country.name.official : `${country.region} • ${country.subregion || 'World'}`}
              </p>
            </div>
          </div>

          {/* Top Right Controls: Favorite & Ask AI */}
          <div className="flex items-center gap-3 w-full md:w-auto justify-end">
            <button
              onClick={() => onOpenAiInsight(country)}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-semibold shadow-md shadow-indigo-500/20 flex items-center gap-2 transition-all hover:scale-105"
            >
              <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
              <span>Ask AI Highlights</span>
            </button>

            <button
              onClick={() => onToggleFavorite(country)}
              className={`px-4 py-2.5 rounded-xl font-semibold text-xs flex items-center gap-2 transition-all border shadow-sm ${
                isFavorite
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700 hover:text-white'
              }`}
            >
              <Star
                className={`w-4 h-4 transition-transform ${
                  isFavorite ? 'fill-amber-400 text-amber-400 scale-110' : 'text-slate-400'
                }`}
              />
              <span>{isFavorite ? 'Saved in Favorites' : 'Add to Favorite'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid: 5 Mandatory Data Points Showcase */}
      <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

        {/* 1. Country Dial Code */}
        <div className="bg-slate-950/60 rounded-2xl p-5 border border-slate-800 hover:border-blue-500/30 transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium uppercase tracking-wider mb-2">
              <span className="flex items-center gap-1.5 text-blue-400">
                <PhoneCall className="w-4 h-4" /> Country Dial Code
              </span>
              <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded text-slate-400">IDD</span>
            </div>

            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-black font-mono text-white tracking-tight">
                {country.dialCode || 'N/A'}
              </span>
              {country.dialCodes.length > 1 && (
                <span className="text-xs text-slate-400">
                  (+{country.dialCodes.length - 1} sub-codes)
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-2">
              International prefix used for making phone calls to {country.name.common}.
            </p>
          </div>

          <button
            onClick={copyDialCode}
            disabled={!country.dialCode}
            className="mt-4 w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700/80 flex items-center justify-center gap-2 transition-colors"
          >
            {copiedDialCode ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied to Clipboard!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-400" />
                <span>Copy Dial Code</span>
              </>
            )}
          </button>
        </div>

        {/* 2. Live Local Time */}
        <div className="bg-slate-950/60 rounded-2xl p-5 border border-slate-800 hover:border-emerald-500/30 transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium uppercase tracking-wider mb-2">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <Clock className="w-4 h-4" /> Local Time & Date
              </span>
              <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300">
                {localTimeDetails.isDaytime ? (
                  <Sun className="w-3 h-3 text-amber-400" />
                ) : (
                  <Moon className="w-3 h-3 text-indigo-400" />
                )}
                <span>{localTimeDetails.isDaytime ? 'Daytime' : 'Night'}</span>
              </div>
            </div>

            <div className="mt-3">
              <div className="text-3xl font-black font-mono text-white tracking-tight flex items-center gap-2">
                <span>{localTimeDetails.timeString}</span>
              </div>
              <div className="text-xs font-medium text-slate-300 mt-1">
                {localTimeDetails.dateString}
              </div>
            </div>

            <p className="text-xs text-slate-400 mt-2">
              Primary Timezone: <span className="text-slate-200 font-mono">{localTimeDetails.timezoneLabel}</span>
            </p>
          </div>

          {country.timezones.length > 1 && (
            <div className="mt-4 pt-2 border-t border-slate-800/80 text-[11px] text-slate-400">
              Total timezones: {country.timezones.join(', ')}
            </div>
          )}
        </div>

        {/* 3. Official Languages */}
        <div className="bg-slate-950/60 rounded-2xl p-5 border border-slate-800 hover:border-purple-500/30 transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium uppercase tracking-wider mb-2">
              <span className="flex items-center gap-1.5 text-purple-400">
                <Languages className="w-4 h-4" /> Official Languages
              </span>
              <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded text-slate-400">
                {Object.keys(country.languages).length} Spoken
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {Object.keys(country.languages).length > 0 ? (
                Object.entries(country.languages).map(([code, name]) => (
                  <span
                    key={code}
                    className="px-3 py-1.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-300 text-xs font-semibold flex items-center gap-1.5"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-400"></span>
                    <span>{name}</span>
                    <span className="text-[10px] opacity-60 font-mono">({code.toUpperCase()})</span>
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-400 italic">No official language recorded</span>
              )}
            </div>
          </div>

          <div className="mt-4 text-xs text-slate-400">
            Official language for administration & communications in {country.name.common}.
          </div>
        </div>

        {/* 4. Live Currency Rates against USD ($) */}
        <div className="bg-slate-950/60 rounded-2xl p-5 border border-slate-800 hover:border-amber-500/30 transition-all lg:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium uppercase tracking-wider mb-3">
              <span className="flex items-center gap-1.5 text-amber-400">
                <DollarSign className="w-4 h-4" /> Current USD Exchange Rate
              </span>
              <span className="text-[10px] bg-amber-500/10 text-amber-300 border border-amber-500/20 px-2.5 py-0.5 rounded-full font-mono">
                Base: $1.00 USD
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Currency Info & Live Rate */}
              <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800">
                <div className="text-xs text-slate-400">Official Currency</div>
                <div className="text-lg font-bold text-white mt-1 flex items-center gap-2">
                  <span>{primaryCurrencyInfo.name}</span>
                  <span className="px-2 py-0.5 text-xs font-mono bg-amber-400/10 text-amber-400 rounded-md border border-amber-400/20">
                    {primaryCurrencyCode} ({primaryCurrencyInfo.symbol || '$'})
                  </span>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800">
                  <div className="text-xs text-slate-400">Live Exchange Rate against USD:</div>
                  <div className="text-xl font-black text-amber-300 font-mono mt-0.5">
                    1 USD = {usdRate ? usdRate.toLocaleString(undefined, { maximumFractionDigits: 4 }) : 'N/A'} {primaryCurrencyCode}
                  </div>
                  {inverseRate > 0 && primaryCurrencyCode !== 'USD' && (
                    <div className="text-xs text-slate-400 font-mono mt-1">
                      1 {primaryCurrencyCode} = ${inverseRate.toFixed(6)} USD
                    </div>
                  )}
                </div>
              </div>

              {/* Interactive Live Converter Widget */}
              <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs text-slate-300 font-semibold mb-2">
                  <span className="flex items-center gap-1">
                    <ArrowRightLeft className="w-3.5 h-3.5 text-blue-400" /> Currency Converter
                  </span>
                  <span className="text-[10px] text-slate-400">Instant</span>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5">
                    <span className="text-xs font-mono font-bold text-slate-400 w-12">$ USD</span>
                    <input
                      type="number"
                      value={calcUsdAmount}
                      onChange={(e) => handleUsdChange(e.target.value)}
                      placeholder="Amount in USD"
                      className="w-full bg-transparent text-white font-mono text-sm focus:outline-none text-right"
                    />
                  </div>

                  <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5">
                    <span className="text-xs font-mono font-bold text-amber-400 w-12">{primaryCurrencyCode}</span>
                    <input
                      type="number"
                      value={calcLocalAmount}
                      onChange={(e) => handleLocalChange(e.target.value)}
                      placeholder={`Amount in ${primaryCurrencyCode}`}
                      className="w-full bg-transparent text-white font-mono text-sm focus:outline-none text-right"
                    />
                  </div>
                </div>

                <div className="text-[11px] text-slate-500 text-right mt-1">
                  Rates updated live from global markets
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 5. Additional Key Quick Stats (Capital, Population, Region, Map) */}
        <div className="bg-slate-950/60 rounded-2xl p-5 border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium uppercase tracking-wider mb-3">
              <span className="flex items-center gap-1.5 text-indigo-400">
                <Globe2 className="w-4 h-4" /> Key Overview
              </span>
              <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded text-slate-400">
                {country.region}
              </span>
            </div>

            <div className="space-y-2.5 text-xs text-slate-300">
              <div className="flex items-center justify-between py-1 border-b border-slate-800/80">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Building className="w-3.5 h-3.5 text-slate-400" /> Capital City
                </span>
                <span className="font-semibold text-white">
                  {country.capital.length > 0 ? country.capital.join(', ') : 'N/A'}
                </span>
              </div>

              <div className="flex items-center justify-between py-1 border-b border-slate-800/80">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-slate-400" /> Total Population
                </span>
                <span className="font-semibold text-white font-mono">
                  {country.population ? country.population.toLocaleString() : 'N/A'}
                </span>
              </div>

              <div className="flex items-center justify-between py-1 border-b border-slate-800/80">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" /> Geographic Coordinates
                </span>
                <span className="font-mono text-slate-300 text-[11px]">
                  {country.latlng.map(n => n.toFixed(1)).join('°, ')}°
                </span>
              </div>
            </div>
          </div>

          <a
            href={mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700/80 flex items-center justify-center gap-2 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5 text-blue-400" />
            <span>Open in Google Maps</span>
          </a>
        </div>

      </div>
    </div>
  );
};
