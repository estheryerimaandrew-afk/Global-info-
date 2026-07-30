import React from 'react';
import { Star, Phone, DollarSign, Clock } from 'lucide-react';
import { CountryData } from '../types';
import { getLocalTimeForTimezone } from '../utils/timeUtils';

interface CountryGridItemProps {
  country: CountryData;
  exchangeRates: { [code: string]: number };
  isFavorite: boolean;
  isSelected: boolean;
  onSelect: (country: CountryData) => void;
  onToggleFavorite: (country: CountryData, e: React.MouseEvent) => void;
}

export const CountryGridItem: React.FC<CountryGridItemProps> = ({
  country,
  exchangeRates,
  isFavorite,
  isSelected,
  onSelect,
  onToggleFavorite,
}) => {
  const currencyKeys = Object.keys(country.currencies);
  const primaryCurrency = currencyKeys[0] || 'USD';
  const usdRate = exchangeRates[primaryCurrency] || (primaryCurrency === 'USD' ? 1 : 0);
  const localTime = getLocalTimeForTimezone(country.timezones);

  return (
    <div
      onClick={() => onSelect(country)}
      className={`group relative bg-slate-900 rounded-2xl p-4 border transition-all cursor-pointer flex flex-col justify-between hover:shadow-xl hover:-translate-y-0.5 ${
        isSelected
          ? 'border-blue-500 ring-2 ring-blue-500/20 bg-slate-900/95 shadow-blue-500/10'
          : 'border-slate-800 hover:border-slate-700'
      }`}
    >
      <div>
        {/* Top bar: Flag, Code & Favorite Star */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src={country.flagPng}
              alt={`${country.name.common} flag`}
              className="w-10 h-7 object-cover rounded shadow-sm border border-slate-700/60"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
            <div>
              <h3 className="font-bold text-slate-100 text-sm group-hover:text-blue-400 transition-colors line-clamp-1">
                {country.name.common}
              </h3>
              <span className="text-[11px] text-slate-400">
                {country.capital.length > 0 ? country.capital[0] : country.region}
              </span>
            </div>
          </div>

          <button
            onClick={(e) => onToggleFavorite(country, e)}
            className="p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
            title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Star
              className={`w-4 h-4 transition-transform ${
                isFavorite ? 'fill-amber-400 text-amber-400 scale-110' : 'text-slate-600 group-hover:text-slate-400'
              }`}
            />
          </button>
        </div>

        {/* Quick Highlights Grid */}
        <div className="mt-4 pt-3 border-t border-slate-800/80 grid grid-cols-2 gap-2 text-xs">
          {/* Dial Code */}
          <div className="bg-slate-950/60 px-2.5 py-1.5 rounded-lg border border-slate-800 flex items-center gap-1.5">
            <Phone className="w-3 h-3 text-blue-400 flex-shrink-0" />
            <span className="font-mono text-slate-200 font-medium truncate">{country.dialCode || 'N/A'}</span>
          </div>

          {/* Time */}
          <div className="bg-slate-950/60 px-2.5 py-1.5 rounded-lg border border-slate-800 flex items-center gap-1.5">
            <Clock className="w-3 h-3 text-emerald-400 flex-shrink-0" />
            <span className="font-mono text-slate-200 font-medium truncate">{localTime.timeString.split(' ')[0]}</span>
          </div>
        </div>

        {/* USD Exchange Rate Badge */}
        <div className="mt-2 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1.5 rounded-lg flex items-center justify-between text-xs">
          <span className="text-amber-400 font-mono font-medium flex items-center gap-1">
            <DollarSign className="w-3 h-3" /> 1 USD
          </span>
          <span className="font-mono text-slate-200 font-bold">
            {usdRate > 0 ? `${usdRate.toLocaleString(undefined, { maximumFractionDigits: 2 })} ${primaryCurrency}` : '1.0 USD'}
          </span>
        </div>
      </div>

      <div className="mt-3 text-[11px] text-slate-400 text-right font-medium group-hover:text-blue-400 flex items-center justify-end gap-1">
        <span>View Details</span>
        <span>→</span>
      </div>
    </div>
  );
};
