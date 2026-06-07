// Weather service - OpenWeatherMap API
// Haalt live weerdata op voor een circuit op basis van GPS coordinaten

import { loadData, saveData } from './storage';

// Mijn gratis API key van OpenWeatherMap
const WEATHER_API_KEY = 'de0d3173e13609efca405438fc130309';
const WEATHER_BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';

// Cache key prefix en TTL (time-to-live) in milliseconden
const CACHE_PREFIX = 'weather_cache_';
const CACHE_TTL = 10 * 60 * 1000; // 10 minuten

// Type voor de weerdata die we terugkrijgen
export type WeatherData = {
  temperature: number;    // in Celsius
  humidity: number;       // percentage
  windSpeed: number;      // m/s
  description: string;    // bv. "clear sky", "light rain"
  icon: string;           // icon code van OpenWeatherMap
  fetchedAt: number;      // timestamp wanneer de data is opgehaald
};

// Weerdata ophalen voor een locatie (met caching)
export async function getWeather(
  latitude: number,
  longitude: number,
  circuitId: string
): Promise<WeatherData | null> {
  const cacheKey = CACHE_PREFIX + circuitId;

  // Eerst proberen uit cache te lezen
  try {
    const cached = await loadData<WeatherData>(cacheKey);

    if (cached && cached.fetchedAt) {
      const age = Date.now() - cached.fetchedAt;

      // Als de data minder dan 10 minuten oud is, gebruik de cache
      if (age < CACHE_TTL) {
        console.log('Weerdata uit cache geladen voor:', circuitId);
        return cached;
      }
    }
  } catch (error) {
    console.log('Fout bij lezen weer-cache:', error);
  }

  // Geen cache of verlopen -> haal nieuwe data op van de API
  try {
    const url = `${WEATHER_BASE_URL}?lat=${latitude}&lon=${longitude}&units=metric&appid=${WEATHER_API_KEY}`;
    const response = await fetch(url);

    if (!response.ok) {
      console.log('Weather API fout:', response.status);
      return null;
    }

    const data = await response.json();

    // Verwerk de API response naar ons eigen formaat
    const weather: WeatherData = {
      temperature: Math.round(data.main.temp * 10) / 10,
      humidity: data.main.humidity,
      windSpeed: Math.round(data.wind.speed * 10) / 10,
      description: data.weather[0].description,
      icon: data.weather[0].icon,
      fetchedAt: Date.now(),
    };

    // Sla op in cache voor de volgende keer
    await saveData(cacheKey, weather);
    console.log('Nieuwe weerdata opgehaald en gecachet voor:', circuitId);

    return weather;
  } catch (error) {
    console.log('Fout bij ophalen weerdata:', error);

    // Als de API call mislukt, probeer toch de (verlopen) cache te gebruiken
    try {
      const staleCache = await loadData<WeatherData>(cacheKey);
      if (staleCache) {
        console.log('Verlopen cache gebruikt als fallback voor:', circuitId);
        return staleCache;
      }
    } catch {
      // Negeer cache-fouten
    }

    return null;
  }
}
