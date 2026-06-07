// Unit/integratietests voor de weather service (OpenWeatherMap + caching)
// We mocken zowel de fetch als de storage-laag zodat we de caching-logica
// kunnen testen zonder echte API of toestel.

import { getWeather } from '../services/weather';
import { loadData, saveData } from '../services/storage';

// Mock de storage-service (een simpele in-memory cache)
jest.mock('../services/storage', () => {
  const store: Record<string, any> = {};
  return {
    loadData: jest.fn(async (key: string) => store[key] ?? null),
    saveData: jest.fn(async (key: string, value: any) => {
      store[key] = value;
    }),
    __reset: () => {
      Object.keys(store).forEach((k) => delete store[k]);
    },
  };
});

// Een geldige OpenWeatherMap-achtige API-respons
const fakeApiResponse = {
  main: { temp: 18.4, humidity: 65 },
  wind: { speed: 3.2 },
  weather: [{ description: 'light rain', icon: '10d' }],
};

beforeEach(() => {
  (require('../services/storage') as any).__reset();
  jest.clearAllMocks();
  // Vaste tijd zodat de cache-TTL voorspelbaar is
  jest.spyOn(Date, 'now').mockReturnValue(1_000_000);
});

afterEach(() => {
  (Date.now as jest.Mock).mockRestore?.();
});

describe('getWeather - verse data ophalen', () => {
  test('haalt data van de API en zet ze om naar ons formaat', async () => {
    global.fetch = jest.fn(() =>
      Promise.resolve({ ok: true, status: 200, json: async () => fakeApiResponse })
    ) as any;

    const result = await getWeather(50.43, 5.97, 'spa');

    expect(result).not.toBeNull();
    expect(result!.temperature).toBe(18.4);
    expect(result!.humidity).toBe(65);
    expect(result!.windSpeed).toBe(3.2);
    expect(result!.description).toBe('light rain');
    expect(result!.icon).toBe('10d');
  });

  test('slaat de opgehaalde data op in de cache', async () => {
    global.fetch = jest.fn(() =>
      Promise.resolve({ ok: true, status: 200, json: async () => fakeApiResponse })
    ) as any;

    await getWeather(50.43, 5.97, 'spa');
    // saveData moet aangeroepen zijn met de cache-key voor dit circuit
    expect(saveData).toHaveBeenCalledWith('weather_cache_spa', expect.any(Object));
  });

  test('geeft null terug als de API een foutstatus geeft', async () => {
    global.fetch = jest.fn(() =>
      Promise.resolve({ ok: false, status: 401, json: async () => ({}) })
    ) as any;

    const result = await getWeather(50.43, 5.97, 'spa');
    expect(result).toBeNull();
  });
});

describe('getWeather - caching', () => {
  test('gebruikt de cache als die nog vers is (geen nieuwe fetch)', async () => {
    // Zet verse cache klaar (net opgehaald op tijd 1_000_000)
    (loadData as jest.Mock).mockResolvedValueOnce({
      temperature: 20,
      humidity: 50,
      windSpeed: 2,
      description: 'clear sky',
      icon: '01d',
      fetchedAt: 1_000_000,
    });
    global.fetch = jest.fn() as any;

    const result = await getWeather(50.43, 5.97, 'spa');

    expect(result!.description).toBe('clear sky');
    // Belangrijk: er mag GEEN nieuwe API-call gebeuren
    expect(global.fetch).not.toHaveBeenCalled();
  });

  test('valt terug op verlopen cache als de API faalt (offline)', async () => {
    // Eerste loadData (verse check) geeft verlopen cache, fetch faalt,
    // tweede loadData (fallback) geeft dezelfde verlopen cache terug
    const staleData = {
      temperature: 15,
      humidity: 80,
      windSpeed: 5,
      description: 'old data',
      icon: '04d',
      fetchedAt: 1, // heel oud -> verlopen
    };
    (loadData as jest.Mock)
      .mockResolvedValueOnce(staleData) // verse-check: te oud
      .mockResolvedValueOnce(staleData); // fallback na fetch-fout
    global.fetch = jest.fn(() => Promise.reject(new Error('offline'))) as any;

    const result = await getWeather(50.43, 5.97, 'spa');
    expect(result!.description).toBe('old data');
  });

  test('geeft null als er geen cache en geen verbinding is', async () => {
    (loadData as jest.Mock).mockResolvedValue(null);
    global.fetch = jest.fn(() => Promise.reject(new Error('offline'))) as any;

    const result = await getWeather(50.43, 5.97, 'spa');
    expect(result).toBeNull();
  });
});
