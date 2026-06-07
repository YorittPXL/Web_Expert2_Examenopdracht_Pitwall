// API service - fetch helpers voor de json-server
// Alle requests naar onze mock-database gaan via dit bestand

import { Platform } from 'react-native';
import type { Circuit, Car, Setup, Session } from '../types';

// Base URL van de json-server
// Op een fysiek toestel (Expo Go) moet je het IP-adres van je computer gebruiken
// Op web of emulator op dezelfde machine kan je localhost gebruiken
// Pas dit IP-adres aan naar dat van jouw computer!
const API_BASE = Platform.select({
  web: 'http://localhost:3000',
  default: 'http://192.168.129.21:3000', // IP-adres van de computer (voor Expo Go)
});

// Timeout voor fetch requests (5 seconden)
// Zonder dit wacht de app standaard ~30 seconden bij een onbereikbare server
// Bij offline gebruik schakelt de app hierdoor snel over naar de cache
const FETCH_TIMEOUT = 5000;

// Fetch met timeout - stopt automatisch als de server niet snel genoeg reageert
function fetchWithTimeout(url: string, options?: RequestInit): Promise<Response> {
  return new Promise((resolve, reject) => {
    // Start een timer die de request annuleert na FETCH_TIMEOUT milliseconden
    const timer = setTimeout(() => {
      reject(new Error('Request timeout'));
    }, FETCH_TIMEOUT);

    fetch(url, options)
      .then((response) => {
        clearTimeout(timer);
        resolve(response);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

// --- Circuits ---

// Alle circuits ophalen
export async function getCircuits(): Promise<Circuit[]> {
  try {
    const response = await fetchWithTimeout(`${API_BASE}/circuits`);
    const data = await response.json();
    return data;
  } catch (error) {
    console.log('Fout bij ophalen circuits:', error);
    return [];
  }
}

// Eén circuit ophalen op basis van ID
export async function getCircuit(id: string): Promise<Circuit | null> {
  try {
    const response = await fetchWithTimeout(`${API_BASE}/circuits/${id}`);
    const data = await response.json();
    return data;
  } catch (error) {
    console.log('Fout bij ophalen circuit:', error);
    return null;
  }
}

// --- Auto's ---

// Alle auto's ophalen
export async function getCars(): Promise<Car[]> {
  try {
    const response = await fetchWithTimeout(`${API_BASE}/cars`);
    const data = await response.json();
    return data;
  } catch (error) {
    console.log('Fout bij ophalen autos:', error);
    return [];
  }
}

// Eén auto ophalen op basis van ID
export async function getCar(id: string): Promise<Car | null> {
  try {
    const response = await fetchWithTimeout(`${API_BASE}/cars/${id}`);
    const data = await response.json();
    return data;
  } catch (error) {
    console.log('Fout bij ophalen auto:', error);
    return null;
  }
}

// Auto verwijderen
export async function deleteCar(id: string): Promise<boolean> {
  try {
    await fetchWithTimeout(`${API_BASE}/cars/${id}`, { method: 'DELETE' });
    return true;
  } catch (error) {
    console.log('Fout bij verwijderen auto:', error);
    return false;
  }
}

// Nieuwe auto aanmaken
export async function createCar(car: Omit<Car, 'id'>): Promise<Car | null> {
  try {
    const response = await fetchWithTimeout(`${API_BASE}/cars`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(car),
    });
    const data = await response.json();
    return data;
  } catch (error) {
    console.log('Fout bij aanmaken auto:', error);
    return null;
  }
}

// --- Setups ---

// Alle setups ophalen
export async function getSetups(): Promise<Setup[]> {
  try {
    const response = await fetchWithTimeout(`${API_BASE}/setups`);
    const data = await response.json();
    return data;
  } catch (error) {
    console.log('Fout bij ophalen setups:', error);
    return [];
  }
}

// Setups ophalen voor een specifieke auto
export async function getSetupsByCar(carId: string): Promise<Setup[]> {
  try {
    const response = await fetchWithTimeout(`${API_BASE}/setups?carId=${carId}`);
    const data = await response.json();
    return data;
  } catch (error) {
    console.log('Fout bij ophalen setups voor auto:', error);
    return [];
  }
}

// Eén setup ophalen op basis van ID
export async function getSetup(id: string): Promise<Setup | null> {
  try {
    const response = await fetchWithTimeout(`${API_BASE}/setups/${id}`);
    const data = await response.json();
    return data;
  } catch (error) {
    console.log('Fout bij ophalen setup:', error);
    return null;
  }
}

// Setup opslaan (nieuw aanmaken)
export async function createSetup(setup: Omit<Setup, 'id'>): Promise<Setup | null> {
  try {
    const response = await fetchWithTimeout(`${API_BASE}/setups`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(setup),
    });
    const data = await response.json();
    return data;
  } catch (error) {
    console.log('Fout bij aanmaken setup:', error);
    return null;
  }
}

// Setup updaten (bestaande aanpassen)
export async function updateSetup(id: string, setup: Partial<Setup>): Promise<Setup | null> {
  try {
    const response = await fetchWithTimeout(`${API_BASE}/setups/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(setup),
    });
    const data = await response.json();
    return data;
  } catch (error) {
    console.log('Fout bij updaten setup:', error);
    return null;
  }
}

// Setup verwijderen
export async function deleteSetup(id: string): Promise<boolean> {
  try {
    await fetchWithTimeout(`${API_BASE}/setups/${id}`, { method: 'DELETE' });
    return true;
  } catch (error) {
    console.log('Fout bij verwijderen setup:', error);
    return false;
  }
}

// --- Sessies ---

// Alle sessies ophalen
export async function getSessions(): Promise<Session[]> {
  try {
    const response = await fetchWithTimeout(`${API_BASE}/sessions`);
    const data = await response.json();
    return data;
  } catch (error) {
    console.log('Fout bij ophalen sessies:', error);
    return [];
  }
}

// Sessie verwijderen
export async function deleteSession(id: string): Promise<boolean> {
  try {
    await fetchWithTimeout(`${API_BASE}/sessions/${id}`, { method: 'DELETE' });
    return true;
  } catch (error) {
    console.log('Fout bij verwijderen sessie:', error);
    return false;
  }
}

// Nieuwe sessie opslaan
export async function createSession(session: Omit<Session, 'id'>): Promise<Session | null> {
  try {
    const response = await fetchWithTimeout(`${API_BASE}/sessions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(session),
    });
    const data = await response.json();
    return data;
  } catch (error) {
    console.log('Fout bij opslaan sessie:', error);
    return null;
  }
}
