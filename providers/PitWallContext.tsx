// PitWall Context Provider
// Centrale state van de applicatie: auth, eenheden, online-status en sessies

import { createContext, useState, useEffect } from 'react';
import { Alert } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { getLoggedInUser, loginUser, registerUser, logoutUser } from '../services/auth';
import { loadData, saveData } from '../services/storage';
import { createSession } from '../services/api';
import type { UnitPreferences, ActiveSession } from '../types';
import type { WeatherData } from '../services/weather';

// Definieer het type van onze context (welke waarden en functies beschikbaar zijn)
type PitWallContextType = {
  // Auth state
  isLoggedIn: boolean;
  loggedUser: string;
  isLoading: boolean;

  // Auth functies
  handleLogin: (username: string, password: string) => Promise<boolean>;
  handleRegister: (username: string, password: string) => Promise<boolean>;
  handleLogout: () => Promise<void>;

  // Eenheden voorkeuren
  units: UnitPreferences;
  togglePressureUnit: () => void;
  toggleTemperatureUnit: () => void;

  // Online status
  isOnline: boolean;

  // Actieve sessies (meerdere auto's kunnen tegelijk rijden)
  activeSessions: ActiveSession[];
  startSession: (circuitId: string, carId: string, setupId: string, weather: WeatherData | null) => Promise<ActiveSession>;
  endSession: (sessionId: string) => Promise<void>;
  updateSessionNotes: (sessionId: string, notes: string) => Promise<void>;
};

// Maak de context aan met een standaardwaarde van null
export const PitWallContext = createContext<PitWallContextType | null>(null);

// De Provider component die alle waarden beschikbaar maakt
export function PitWallProvider({ children }: { children: React.ReactNode }) {
  // Auth state variabelen
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loggedUser, setLoggedUser] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Online status bijhouden
  const [isOnline, setIsOnline] = useState(true);

  // Eenheden voorkeuren (standaard PSI en Celsius)
  const [units, setUnits] = useState<UnitPreferences>({
    pressure: 'psi',
    temperature: 'celsius',
  });

  // Actieve sessies - worden bewaard in AsyncStorage zodat ze app-herstart overleven
  const [activeSessions, setActiveSessions] = useState<ActiveSession[]>([]);

  // Bij het opstarten van de app: check gebruiker, laad eenheden, start netwerk-listener
  useEffect(() => {
    checkUser();
    loadUnitPreferences();
    loadActiveSessions();

    // Luister naar veranderingen in de netwerkstatus
    const unsubscribe = NetInfo.addEventListener((state) => {
      const online = state.isConnected ?? false;
      setIsOnline(online);

      if (!online) {
        console.log('Netwerk offline - app werkt in offline modus');
      } else {
        console.log('Netwerk online');
      }
    });

    // Opruimen wanneer het component wordt verwijderd
    return () => unsubscribe();
  }, []);

  // Controleer of er een gebruiker ingelogd is (bij app-start)
  async function checkUser() {
    try {
      const username = await getLoggedInUser();
      if (username) {
        setIsLoggedIn(true);
        setLoggedUser(username);
        console.log('Ingelogde gebruiker gevonden:', username);
      } else {
        console.log('Geen gebruiker ingelogd');
      }
    } catch (error) {
      console.error('Fout bij controleren gebruiker:', error);
    } finally {
      setIsLoading(false);
    }
  }

  // Eenheden voorkeuren laden uit lokale opslag
  async function loadUnitPreferences() {
    const saved = await loadData<UnitPreferences>('unit_preferences');
    if (saved) {
      setUnits(saved);
    }
  }

  // Actieve sessies laden vanuit AsyncStorage (bij app-start)
  async function loadActiveSessions() {
    const saved = await loadData<ActiveSession[]>('active_sessions');
    if (saved) {
      setActiveSessions(saved);
    }
  }

  // Actieve sessies opslaan naar AsyncStorage
  async function saveActiveSessions(sessions: ActiveSession[]) {
    setActiveSessions(sessions);
    await saveData('active_sessions', sessions);
  }

  // Nieuwe sessie starten
  async function startSession(
    circuitId: string,
    carId: string,
    setupId: string,
    weather: WeatherData | null
  ): Promise<ActiveSession> {
    const newSession: ActiveSession = {
      id: `session_${Date.now()}`,
      circuitId,
      carId,
      setupId,
      startedAt: new Date().toISOString(),
      weather: weather ? {
        temperature: weather.temperature,
        humidity: weather.humidity,
        windSpeed: weather.windSpeed,
        description: weather.description,
        icon: weather.icon,
      } : null,
      notes: '',
    };

    const updated = [...activeSessions, newSession];
    await saveActiveSessions(updated);
    return newSession;
  }

  // Sessie afsluiten: opslaan in History (json-server) en verwijderen uit actief
  async function endSession(sessionId: string) {
    const session = activeSessions.find((s) => s.id === sessionId);
    if (!session) return;

    // Opslaan als afgesloten sessie in json-server
    // Foto's zitten op setup-niveau, niet op sessie-niveau
    await createSession({
      circuitId: session.circuitId,
      carId: session.carId,
      setupId: session.setupId,
      date: new Date().toISOString(),
      weather: session.weather ?? undefined,
      notes: session.notes || undefined,
    });

    // Verwijderen uit de actieve sessies
    const updated = activeSessions.filter((s) => s.id !== sessionId);
    await saveActiveSessions(updated);
  }

  // Notities bijwerken voor een actieve sessie
  async function updateSessionNotes(sessionId: string, notes: string) {
    const updated = activeSessions.map((s) =>
      s.id === sessionId ? { ...s, notes } : s
    );
    await saveActiveSessions(updated);
  }

  // Eenheden opslaan naar lokale opslag
  async function saveUnitPreferences(newUnits: UnitPreferences) {
    setUnits(newUnits);
    await saveData('unit_preferences', newUnits);
  }

  // Inloggen
  async function handleLogin(username: string, password: string): Promise<boolean> {
    const success = await loginUser(username, password);

    if (success) {
      setIsLoggedIn(true);
      setLoggedUser(username);
      return true;
    }

    return false;
  }

  // Registreren
  async function handleRegister(username: string, password: string): Promise<boolean> {
    const success = await registerUser(username, password);
    return success;
  }

  // Uitloggen
  async function handleLogout() {
    await logoutUser();
    setIsLoggedIn(false);
    setLoggedUser('');
    Alert.alert('Logged out', 'You have been logged out successfully.');
  }

  // Wissel druk-eenheid (PSI <-> Bar) en sla op
  function togglePressureUnit() {
    const newUnits = {
      ...units,
      pressure: units.pressure === 'psi' ? 'bar' as const : 'psi' as const,
    };
    saveUnitPreferences(newUnits);
  }

  // Wissel temperatuur-eenheid (Celsius <-> Fahrenheit) en sla op
  function toggleTemperatureUnit() {
    const newUnits = {
      ...units,
      temperature: units.temperature === 'celsius' ? 'fahrenheit' as const : 'celsius' as const,
    };
    saveUnitPreferences(newUnits);
  }

  // Alle waarden en functies beschikbaar maken via de context
  return (
    <PitWallContext.Provider
      value={{
        isLoggedIn,
        loggedUser,
        isLoading,
        handleLogin,
        handleRegister,
        handleLogout,
        units,
        togglePressureUnit,
        toggleTemperatureUnit,
        isOnline,
        activeSessions,
        startSession,
        endSession,
        updateSessionNotes,
      }}
    >
      {children}
    </PitWallContext.Provider>
  );
}
