// Storage service - AsyncStorage helpers voor lokale data opslag
// Wordt gebruikt voor het cachen van setups, sessies en weerdata

import AsyncStorage from '@react-native-async-storage/async-storage';

// Data opslaan (objecten worden automatisch naar JSON geconverteerd)
export async function saveData(key: string, value: any): Promise<void> {
  try {
    const jsonValue = JSON.stringify(value);
    await AsyncStorage.setItem(key, jsonValue);
  } catch (error) {
    console.log('Fout bij opslaan data:', error);
  }
}

// Data ophalen (wordt automatisch van JSON terug naar object geconverteerd)
export async function loadData<T>(key: string): Promise<T | null> {
  try {
    const jsonValue = await AsyncStorage.getItem(key);
    if (jsonValue === null) {
      return null;
    }
    return JSON.parse(jsonValue) as T;
  } catch (error) {
    console.log('Fout bij laden data:', error);
    return null;
  }
}

// Data verwijderen
export async function removeData(key: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(key);
  } catch (error) {
    console.log('Fout bij verwijderen data:', error);
  }
}

// Alle opgeslagen keys ophalen (handig voor debuggen)
export async function getAllKeys(): Promise<string[]> {
  try {
    const keys = await AsyncStorage.getAllKeys();
    return [...keys]; // Converteer van readonly naar gewone array
  } catch (error) {
    console.log('Fout bij ophalen keys:', error);
    return [];
  }
}
