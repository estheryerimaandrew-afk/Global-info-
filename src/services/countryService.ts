import { CountryData, ExchangeRatesData } from '../types';
import { FALLBACK_COUNTRIES, FALLBACK_RATES } from '../data/fallbackCountries';
import { extractDialCode } from '../utils/timeUtils';

const FAVORITES_KEY = 'app_favorite_countries';

/**
 * Normalizes raw API response from REST Countries into clean CountryData object
 */
function normalizeCountryData(raw: any): CountryData {
  const cca2 = raw.cca2 || 'XX';
  const cca3 = raw.cca3 || 'XXX';
  const flagEmoji = raw.flag || '🏳️';
  const flagPng = raw.flags?.png || raw.flags?.svg || `https://flagcdn.com/w320/${cca2.toLowerCase()}.png`;

  const { dialCode, dialCodes } = extractDialCode(raw.idd);

  return {
    name: {
      common: raw.name?.common || 'Unknown Country',
      official: raw.name?.official || raw.name?.common || 'Unknown Country',
    },
    cca2,
    cca3,
    flag: flagEmoji,
    flagPng,
    dialCode,
    dialCodes,
    languages: raw.languages || {},
    currencies: raw.currencies || {},
    timezones: raw.timezones && raw.timezones.length > 0 ? raw.timezones : ['UTC'],
    capital: raw.capital || [],
    region: raw.region || 'World',
    subregion: raw.subregion || '',
    population: raw.population || 0,
    latlng: raw.latlng || [0, 0],
    coatOfArms: raw.coatOfArms,
  };
}

/**
 * Fetches full country list with fallback mechanism
 */
export async function fetchAllCountries(): Promise<CountryData[]> {
  try {
    // Attempt local API proxy first
    const response = await fetch('/api/countries');
    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data) && data.length > 0) {
        return data.map(normalizeCountryData);
      }
    }
    
    // Attempt direct restcountries as second option
    const directRes = await fetch('https://restcountries.com/v3.1/all?fields=name,flags,cca2,cca3,idd,languages,currencies,timezones,capital,region,subregion,population,latlng');
    if (directRes.ok) {
      const data = await directRes.json();
      if (Array.isArray(data) && data.length > 0) {
        return data.map(normalizeCountryData);
      }
    }
  } catch (err) {
    console.warn('Network request for countries failed, using fallback dataset:', err);
  }

  // Fallback to comprehensive built-in dataset
  return FALLBACK_COUNTRIES;
}

/**
 * Fetches latest USD exchange rates with fallback
 */
export async function fetchExchangeRates(): Promise<{ [code: string]: number }> {
  try {
    const res = await fetch('/api/exchange-rates');
    if (res.ok) {
      const data: ExchangeRatesData = await res.json();
      if (data && data.rates) {
        return data.rates;
      }
    }

    const directRes = await fetch('https://open.er-api.com/v6/latest/USD');
    if (directRes.ok) {
      const data = await directRes.json();
      if (data && data.rates) {
        return data.rates;
      }
    }
  } catch (err) {
    console.warn('Network request for exchange rates failed, using fallback rates:', err);
  }

  return FALLBACK_RATES;
}

/**
 * Reads favorite country CCA3 codes from localStorage
 */
export function getFavoriteCountryCodes(): string[] {
  try {
    const stored = localStorage.getItem(FAVORITES_KEY);
    return stored ? JSON.parse(stored) : ['USA', 'GBR', 'JPN', 'FRA'];
  } catch {
    return ['USA', 'GBR', 'JPN', 'FRA'];
  }
}

/**
 * Saves favorite country CCA3 codes to localStorage
 */
export function saveFavoriteCountryCodes(codes: string[]): void {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(codes));
  } catch (err) {
    console.error('Failed to save favorites to localStorage:', err);
  }
}

/**
 * Filters countries by query string across name, iso, capital, dial code, languages, etc.
 */
export function searchCountries(countries: CountryData[], query: string): CountryData[] {
  if (!query || !query.trim()) return countries;

  const q = query.trim().toLowerCase();
  
  // Clean query without '+' for dial code lookup (e.g., "+33" -> "33" or "44")
  const cleanQ = q.startsWith('+') ? q.slice(1) : q;

  return countries.filter((c) => {
    // 1. Common & Official Name match
    if (c.name.common.toLowerCase().includes(q)) return true;
    if (c.name.official.toLowerCase().includes(q)) return true;

    // 2. ISO codes match (US, USA, JPN, etc.)
    if (c.cca2.toLowerCase() === q || c.cca3.toLowerCase() === q) return true;

    // 3. Dial Code match (e.g., "+33", "33", "+1")
    if (c.dialCode.toLowerCase().includes(q) || c.dialCode.replace('+', '').includes(cleanQ)) return true;

    // 4. Capital match
    if (c.capital.some(cap => cap.toLowerCase().includes(q))) return true;

    // 5. Currency code match (e.g., "EUR", "Yen", "Dollar")
    const currencyMatch = Object.entries(c.currencies).some(([code, info]) => 
      code.toLowerCase().includes(q) || info.name.toLowerCase().includes(q)
    );
    if (currencyMatch) return true;

    // 6. Language match (e.g., "French", "Japanese", "Spanish")
    const langMatch = Object.values(c.languages).some(lang => lang.toLowerCase().includes(q));
    if (langMatch) return true;

    return false;
  });
}
