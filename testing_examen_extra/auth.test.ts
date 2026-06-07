// Unit tests voor de authenticatie service
// Test de registratie, login en logout functies

import { registerUser, loginUser, getLoggedInUser, logoutUser } from '../services/auth';
import * as SecureStore from 'expo-secure-store';

// Mock expo-secure-store zodat we niet op een echt toestel hoeven te draaien
jest.mock('expo-secure-store', () => {
  const store: Record<string, string> = {};
  return {
    setItemAsync: jest.fn(async (key: string, value: string) => {
      store[key] = value;
    }),
    getItemAsync: jest.fn(async (key: string) => {
      return store[key] ?? null;
    }),
    deleteItemAsync: jest.fn(async (key: string) => {
      delete store[key];
    }),
    // Reset functie voor tussen tests
    __reset: () => {
      Object.keys(store).forEach(key => delete store[key]);
    },
  };
});

// Reset de mock store voor elke test
beforeEach(() => {
  (SecureStore as any).__reset();
  jest.clearAllMocks();
});

describe('registerUser', () => {
  test('registratie van een nieuwe gebruiker lukt', async () => {
    const result = await registerUser('testuser', 'wachtwoord123');
    expect(result).toBe(true);
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith('testuser', 'wachtwoord123');
  });

  test('registratie van een bestaande gebruiker mislukt', async () => {
    // Eerste keer registreren
    await registerUser('testuser', 'wachtwoord123');
    // Tweede keer met dezelfde naam
    const result = await registerUser('testuser', 'anderWachtwoord');
    expect(result).toBe(false);
  });
});

describe('loginUser', () => {
  test('inloggen met juiste gegevens lukt', async () => {
    await registerUser('testuser', 'wachtwoord123');
    const result = await loginUser('testuser', 'wachtwoord123');
    expect(result).toBe(true);
  });

  test('inloggen met fout wachtwoord mislukt', async () => {
    await registerUser('testuser', 'wachtwoord123');
    const result = await loginUser('testuser', 'foutwachtwoord');
    expect(result).toBe(false);
  });

  test('inloggen met onbekende gebruiker mislukt', async () => {
    const result = await loginUser('onbekend', 'wachtwoord123');
    expect(result).toBe(false);
  });
});

describe('getLoggedInUser', () => {
  test('geeft null als niemand ingelogd is', async () => {
    const result = await getLoggedInUser();
    expect(result).toBeNull();
  });

  test('geeft de gebruikersnaam terug na inloggen', async () => {
    await registerUser('testuser', 'wachtwoord123');
    await loginUser('testuser', 'wachtwoord123');
    const result = await getLoggedInUser();
    expect(result).toBe('testuser');
  });
});

describe('logoutUser', () => {
  test('na uitloggen is er geen gebruiker meer ingelogd', async () => {
    await registerUser('testuser', 'wachtwoord123');
    await loginUser('testuser', 'wachtwoord123');
    await logoutUser();
    const result = await getLoggedInUser();
    expect(result).toBeNull();
  });
});
