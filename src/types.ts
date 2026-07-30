export interface CountryName {
  common: string;
  official: string;
}

export interface CurrencyInfo {
  name: string;
  symbol: string;
}

export interface CountryData {
  name: CountryName;
  cca2: string;
  cca3: string;
  flag: string;
  flagPng: string;
  dialCode: string;
  dialCodes: string[];
  languages: { [code: string]: string };
  currencies: { [code: string]: CurrencyInfo };
  timezones: string[];
  capital: string[];
  region: string;
  subregion: string;
  population: number;
  latlng: [number, number];
  coatOfArms?: { png?: string; svg?: string };
}

export interface ExchangeRatesData {
  result: string;
  base_code: string;
  rates: { [code: string]: number };
  time_last_update_utc?: string;
}

export interface CountryInsight {
  highlights: string[];
  businessEtiquette: string;
  travelTip: string;
  localPhrase: {
    phrase: string;
    translation: string;
    pronunciation: string;
  };
}

export interface LocalTimeDetails {
  timeString: string;
  dateString: string;
  timezoneLabel: string;
  offsetHours: number;
  offsetMinutes: number;
  isDaytime: boolean;
}
