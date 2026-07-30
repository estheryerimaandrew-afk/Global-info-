import React, { useState, useEffect } from 'react';
import { X, Sparkles, Compass, Briefcase, MessageSquareQuote, RefreshCw, AlertCircle } from 'lucide-react';
import { CountryData, CountryInsight } from '../types';

interface AIInsightModalProps {
  country: CountryData | null;
  isOpen: boolean;
  onClose: () => void;
}

export const AIInsightModal: React.FC<AIInsightModalProps> = ({ country, isOpen, onClose }) => {
  const [insight, setInsight] = useState<CountryInsight | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && country) {
      fetchInsight(country);
    }
  }, [isOpen, country?.cca3]);

  const fetchInsight = async (targetCountry: CountryData) => {
    setLoading(true);
    setError(null);
    setInsight(null);

    const primaryCurrency = Object.keys(targetCountry.currencies)[0] || 'USD';
    const capital = targetCountry.capital[0] || 'N/A';

    try {
      const res = await fetch('/api/gemini/country-insight', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          countryName: targetCountry.name.common,
          code: targetCountry.cca3,
          currencyCode: primaryCurrency,
          capital,
        }),
      });

      const data = await res.json();
      if (data.fallback) {
        setInsight(data.fallback);
      } else if (data.highlights) {
        setInsight(data);
      } else {
        throw new Error('Unexpected AI response format');
      }
    } catch (err: any) {
      console.error('Failed to load AI insight:', err);
      setError('Could not fetch AI insights right now.');
      setInsight({
        highlights: [
          `Rich cultural heritage and unique local traditions in ${targetCountry.name.common}.`,
          `Key economic and political hub in the ${targetCountry.region} region.`,
          `Vibrant scenery, historic monuments, and distinct local gastronomy.`
        ],
        businessEtiquette: 'Punctuality and polite greetings are standard across professional settings.',
        travelTip: 'Verify visa regulations and check local seasonal climates before traveling.',
        localPhrase: { phrase: 'Hello', translation: 'Greetings', pronunciation: 'Heh-loh' }
      });
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !country) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-slate-950 via-indigo-950/40 to-slate-950">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-500/30 text-purple-300 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-purple-400 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl">{country.flag}</span>
                <h2 className="text-lg font-bold text-white">
                  AI Travel & Cultural Brief: {country.name.common}
                </h2>
              </div>
              <p className="text-xs text-slate-400">
                Generated via Gemini 3.6 Flash Server-Side Intelligence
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

        {/* Content */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {loading ? (
            <div className="py-16 text-center space-y-4">
              <RefreshCw className="w-8 h-8 text-purple-400 animate-spin mx-auto" />
              <p className="text-sm font-medium text-slate-300">
                Consulting Gemini AI for {country.name.common} cultural highlights...
              </p>
            </div>
          ) : insight ? (
            <>
              {/* Highlights */}
              <div className="bg-slate-950/60 p-5 rounded-2xl border border-slate-800 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-purple-400 flex items-center gap-2">
                  <Sparkles className="w-4 h-4" /> Top Highlights & Culture
                </h3>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-200">
                  {insight.highlights.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-purple-400 font-bold">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Business Etiquette & Travel Tip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800 space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
                    <Briefcase className="w-4 h-4" /> Business Etiquette
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {insight.businessEtiquette}
                  </p>
                </div>

                <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800 space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                    <Compass className="w-4 h-4" /> Travel & Cuisine Tip
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {insight.travelTip}
                  </p>
                </div>
              </div>

              {/* Local Language Phrase */}
              {insight.localPhrase && (
                <div className="bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent p-4 rounded-2xl border border-amber-500/20 flex items-start gap-3">
                  <MessageSquareQuote className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-amber-400">
                      Useful Local Phrase
                    </div>
                    <div className="text-lg font-bold text-white font-mono mt-1">
                      "{insight.localPhrase.phrase}"
                    </div>
                    <div className="text-xs text-slate-300 mt-0.5">
                      Translation: <strong className="text-amber-200">{insight.localPhrase.translation}</strong>
                    </div>
                    {insight.localPhrase.pronunciation && (
                      <div className="text-[11px] text-slate-400 italic mt-0.5">
                        Pronunciation: [{insight.localPhrase.pronunciation}]
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          ) : null}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950/80 border-t border-slate-800 flex justify-between items-center">
          <button
            onClick={() => fetchInsight(country)}
            disabled={loading}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 flex items-center gap-1.5 transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Regenerate</span>
          </button>

          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold transition-all"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
