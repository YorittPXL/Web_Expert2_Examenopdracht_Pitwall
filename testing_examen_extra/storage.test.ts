// Tests voor de storage service (opslaan/laden/verwijderen via AsyncStorage)

import { saveData, loadData, removeData } from '../services/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => {
  const store: Record<string, string> = {};
  return {
    setItem: jest.fn(async (key: string, value: string) => {
      store[key] = value;
    }),
    getItem: jest.fn(async (key: string) => {
      return store[key] ?? null;
    }),
    removeItem: jest.fn(async (key: string) => {
      delete store[key];
    }),
    getAllKeys: jest.fn(async () => Object.keys(store)),
    __reset: () => {
      Object.keys(store).forEach(key => delete store[key]);
    },
  };
});

beforeEach(() => {
  (AsyncStorage as any).__reset();
  jest.clearAllMocks();
});

describe('saveData en loadData', () => {
  test('een string opslaan en ophalen', async () => {
    await saveData('test_key', 'test_value');
    const result = await loadData<string>('test_key');
    expect(result).toBe('test_value');
  });

  test('een object opslaan en ophalen', async () => {
    const data = { name: 'Spa Baseline', brakeBias: 57.0 };
    await saveData('setup', data);
    const result = await loadData<typeof data>('setup');
    expect(result).toEqual(data);
  });

  test('een array opslaan en ophalen', async () => {
    const data = ['photo1.jpg', 'photo2.jpg'];
    await saveData('photos', data);
    const result = await loadData<string[]>('photos');
    expect(result).toEqual(data);
  });

  test('niet-bestaande key geeft null', async () => {
    const result = await loadData('onbekend');
    expect(result).toBeNull();
  });
});

describe('removeData', () => {
  test('verwijderde data is niet meer beschikbaar', async () => {
    await saveData('test_key', 'test_value');
    await removeData('test_key');
    const result = await loadData('test_key');
    expect(result).toBeNull();
  });
});
