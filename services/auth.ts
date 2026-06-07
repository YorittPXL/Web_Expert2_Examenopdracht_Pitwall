// Authenticatie service - SecureStore wrappers
// Slaat inloggegevens veilig lokaal op het toestel op

import * as SecureStore from 'expo-secure-store';

// Key die we gebruiken om bij te houden wie er ingelogd is
const LOGGED_IN_KEY = 'userLoggedIn';

// Registreer een nieuwe gebruiker (sla wachtwoord op onder gebruikersnaam)
export async function registerUser(username: string, password: string): Promise<boolean> {
  try {
    // Check of de gebruikersnaam al bestaat
    const existing = await SecureStore.getItemAsync(username);
    if (existing !== null) {
      return false; // Gebruiker bestaat al
    }

    // Sla het wachtwoord op onder de gebruikersnaam als key
    await SecureStore.setItemAsync(username, password);
    return true;
  } catch (error) {
    console.log('Fout bij registratie:', error);
    return false;
  }
}

// Log een gebruiker in door credentials te vergelijken
export async function loginUser(username: string, password: string): Promise<boolean> {
  try {
    // Haal het opgeslagen wachtwoord op voor deze gebruiker
    const storedPassword = await SecureStore.getItemAsync(username);

    if (storedPassword === null) {
      return false; // Gebruiker niet gevonden
    }

    if (storedPassword !== password) {
      return false; // Wachtwoord klopt niet
    }

    // Sla op dat deze gebruiker nu ingelogd is
    await SecureStore.setItemAsync(LOGGED_IN_KEY, username);
    return true;
  } catch (error) {
    console.log('Fout bij inloggen:', error);
    return false;
  }
}

// Haal de huidige ingelogde gebruiker op
export async function getLoggedInUser(): Promise<string | null> {
  try {
    const result = await SecureStore.getItemAsync(LOGGED_IN_KEY);

    // 'none' betekent uitgelogd, null betekent eerste keer app openen
    if (result === null || result === 'none') {
      return null;
    }

    return result;
  } catch (error) {
    console.log('Fout bij ophalen gebruiker:', error);
    return null;
  }
}

// Log de gebruiker uit
export async function logoutUser(): Promise<void> {
  try {
    await SecureStore.setItemAsync(LOGGED_IN_KEY, 'none');
  } catch (error) {
    console.log('Fout bij uitloggen:', error);
  }
}
