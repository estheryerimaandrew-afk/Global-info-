import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Google GenAI client lazily or when GEMINI_API_KEY is available
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is not configured.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Exchange Rates Proxy endpoint
app.get('/api/exchange-rates', async (req, res) => {
  try {
    const response = await fetch('https://open.er-api.com/v6/latest/USD');
    if (!response.ok) {
      throw new Error(`Failed to fetch exchange rates: ${response.statusText}`);
    }
    const data = await response.json();
    res.json(data);
  } catch (error: any) {
    console.error('Exchange rates proxy error:', error);
    res.status(500).json({ error: error.message || 'Failed to fetch live currency rates' });
  }
});

// REST Countries Proxy endpoint
app.get('/api/countries', async (req, res) => {
  try {
    const response = await fetch('https://restcountries.com/v3.1/all?fields=name,flags,cca2,cca3,idd,languages,currencies,timezones,capital,region,subregion,population,latlng,coatOfArms');
    if (!response.ok) {
      throw new Error(`REST Countries returned status ${response.status}`);
    }
    const data = await response.json();
    res.json(data);
  } catch (error: any) {
    console.error('REST Countries proxy error:', error);
    res.status(500).json({ error: error.message || 'Failed to fetch country list' });
  }
});

// Server-Side Gemini API for AI Country Insights & Culture/Travel Brief
app.post('/api/gemini/country-insight', async (req, res) => {
  try {
    const { countryName, code, currencyCode, capital } = req.body;
    if (!countryName) {
      return res.status(400).json({ error: 'Country name is required' });
    }

    const ai = getGeminiClient();
    const prompt = `Provide a fast, fascinating, and accurate summary for ${countryName} (${code || ''}, Capital: ${capital || 'N/A'}, Currency: ${currencyCode || 'N/A'}).
Include:
1. 3 Famous Highlights or Cultural Facts
2. Business & Greeting Etiquette (1-2 sentences)
3. Best Time to Visit & Local Cuisine Specialty (1-2 sentences)
4. Useful Local Greeting/Phrase in their official language.

Return the response in JSON format with keys:
- highlights: array of 3 bullet points
- businessEtiquette: string
- travelTip: string
- localPhrase: { phrase: string, translation: string, pronunciation: string }`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const jsonText = response.text || '{}';
    const parsed = JSON.parse(jsonText);
    res.json(parsed);
  } catch (error: any) {
    console.error('Gemini API Error:', error);
    res.status(500).json({
      error: error.message || 'Failed to generate country insights',
      fallback: {
        highlights: [
          `Rich cultural heritage and unique landmarks in ${req.body.countryName || 'the country'}.`,
          `Diverse geographic landscape and vibrant local communities.`,
          `Distinct economic and culinary traditions.`
        ],
        businessEtiquette: 'Punctuality and polite greetings are universally appreciated.',
        travelTip: 'Check local weather and seasonal festivals before traveling.',
        localPhrase: { phrase: 'Hello', translation: 'Welcome', pronunciation: 'Heh-loh' }
      }
    });
  }
});

async function startServer() {
  // Vite middleware for dev or static server for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
