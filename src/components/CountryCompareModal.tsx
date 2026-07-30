import React, { useState } from 'react';
import { X, Scale, Phone, Clock, Languages, DollarSign, Plus, Trash2 } from 'lucide-react';
import { CountryData } from '../types';
import { getLocalTimeForTimezone } from '../utils/timeUtils';

interface CountryCompareModalProps {
  isOpen: boolean;
  onClose: () => void;
  allCountries: CountryData[];
  favoriteCountries: CountryData[];
  exchangeRates: { [code: string]: number };
}

export const CountryCompareModal: React.FC<CountryCompareModalProps> = ({
  isOpen,
  onClose,
  allCountries,
  favoriteCountries,
  exchangeRates,
}) => {
  if (!isOpen) return null;

  // Selected countries to compare (default to first 3 favorites or first 3 countries)
  const initialCompareList = favoriteCountries.length >= 2
    ? favoriteCountries.slice(0, 3)
    : allCountries.slice(0, 3);

  const [compareList, setCompareList] = useState<CountryData[]>(initialCompareList);
  const [selectedToAddCode, setSelectedToAddCode] = useState('');

  const handleAddCountry = () => {
    if (!selectedToAddCode) return;
    const found = allCountries.find((c) => c.cca3 === selectedToAddCode);
    if (found && !compareList.some((c) => c.cca3 === found.cca3)) {
      setCompareList([...compareList, found]);
    }
    setSelectedToAddCode('');
  };

  const handleRemoveCountry = (cca3: string) => {
    setCompareList(compareList.filter((c) => c.cca3 !== cca3));
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-5xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Side-by-Side Country Comparison</h2>
              <p className="text-xs text-slate-400">
                Compare dial codes, local times, official languages, and live USD rates.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Add Country Selector */}
        <div className="p-4 bg-slate-950/40 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3 px-6">
          <div className="text-xs text-slate-400 font-medium">
            Comparing <strong className="text-white">{compareList.length}</strong> countries (max 4):
          </div>

          {compareList.length < 4 && (
            <div className="flex items-center gap-2">
              <select
                value={selectedToAddCode}
                onChange={(e) => setSelectedToAddCode(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
              >
                <option value="">+ Add country to compare...</option>
                {allCountries
                  .filter((c) => !compareList.some((comp) => comp.cca3 === c.cca3))
                  .slice(0, 100)
                  .map((c) => (
                    <option key={c.cca3} value={c.cca3}>
                      {c.flag} {c.name.common} ({c.cca3})
                    </option>
                  ))}
              </select>
              <button
                onClick={handleAddCountry}
                disabled={!selectedToAddCode}
                className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold disabled:opacity-40 transition-all flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>
          )}
        </div>

        {/* Comparison Table */}
        <div className="p-6 overflow-x-auto flex-1">
          {compareList.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-sm">
              No countries selected for comparison. Add countries using the dropdown above!
            </div>
          ) : (
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr>
                  <th className="p-3 text-xs font-semibold uppercase text-slate-400 w-36 bg-slate-950/40 border-b border-slate-800">
                    Feature
                  </th>
                  {compareList.map((country) => (
                    <th key={country.cca3} className="p-3 border-b border-slate-800 bg-slate-950/20 min-w-[180px]">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <img
                            src={country.flagPng}
                            alt=""
                            className="w-7 h-5 object-cover rounded shadow-sm border border-slate-700/60"
                          />
                          <div>
                            <div className="font-bold text-white text-sm">{country.name.common}</div>
                            <div className="text-[10px] text-slate-400 font-mono">{country.cca3}</div>
                          </div>
                        </div>
                        <button
                          onClick={() => handleRemoveCountry(country.cca3)}
                          className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                          title="Remove from comparison"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-xs text-slate-200">
                {/* Dial Code Row */}
                <tr>
                  <td className="p-3 text-slate-400 font-medium bg-slate-950/40 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-blue-400" /> Dial Code
                  </td>
                  {compareList.map((c) => (
                    <td key={c.cca3} className="p-3 font-mono font-bold text-white text-sm">
                      {c.dialCode || 'N/A'}
                    </td>
                  ))}
                </tr>

                {/* Local Time Row */}
                <tr>
                  <td className="p-3 text-slate-400 font-medium bg-slate-950/40 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-emerald-400" /> Local Time
                  </td>
                  {compareList.map((c) => {
                    const time = getLocalTimeForTimezone(c.timezones);
                    return (
                      <td key={c.cca3} className="p-3">
                        <div className="font-mono font-bold text-white text-sm">{time.timeString}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{time.timezoneLabel}</div>
                      </td>
                    );
                  })}
                </tr>

                {/* USD Exchange Rate Row */}
                <tr>
                  <td className="p-3 text-slate-400 font-medium bg-slate-950/40 flex items-center gap-1.5">
                    <DollarSign className="w-3.5 h-3.5 text-amber-400" /> USD Rate
                  </td>
                  {compareList.map((c) => {
                    const code = Object.keys(c.currencies)[0] || 'USD';
                    const rate = exchangeRates[code] || 1;
                    return (
                      <td key={c.cca3} className="p-3">
                        <div className="font-mono font-bold text-amber-300">
                          1 USD = {rate.toLocaleString()} {code}
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          {c.currencies[code]?.name || code}
                        </div>
                      </td>
                    );
                  })}
                </tr>

                {/* Languages Row */}
                <tr>
                  <td className="p-3 text-slate-400 font-medium bg-slate-950/40 flex items-center gap-1.5">
                    <Languages className="w-3.5 h-3.5 text-purple-400" /> Official Languages
                  </td>
                  {compareList.map((c) => (
                    <td key={c.cca3} className="p-3">
                      <div className="flex flex-wrap gap-1">
                        {Object.values(c.languages).map((lang) => (
                          <span
                            key={lang}
                            className="px-2 py-0.5 rounded bg-purple-500/10 text-purple-300 text-[10px] font-medium border border-purple-500/20"
                          >
                            {lang}
                          </span>
                        ))}
                      </div>
                    </td>
                  ))}
                </tr>

                {/* Capital & Region Row */}
                <tr>
                  <td className="p-3 text-slate-400 font-medium bg-slate-950/40">
                    Capital & Region
                  </td>
                  {compareList.map((c) => (
                    <td key={c.cca3} className="p-3">
                      <div className="font-medium text-white">
                        {c.capital.length > 0 ? c.capital.join(', ') : 'N/A'}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        {c.region} ({c.subregion})
                      </div>
                    </td>
                  ))}
                </tr>

                {/* Population Row */}
                <tr>
                  <td className="p-3 text-slate-400 font-medium bg-slate-950/40">
                    Population
                  </td>
                  {compareList.map((c) => (
                    <td key={c.cca3} className="p-3 font-mono text-slate-300">
                      {c.population ? c.population.toLocaleString() : 'N/A'}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-950/80 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold transition-all"
          >
            Close Comparison
          </button>
        </div>
      </div>
    </div>
  );
};
