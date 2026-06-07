// Type definities voor de hele applicatie
// Hier definieren we de structuur van onze data

// Gebruiker
export type User = {
  username: string;
  role: 'driver' | 'engineer';
};

// Circuit met GPS coordinaten (voor locatie-detectie)
export type Circuit = {
  id: string;
  name: string;
  country: string;
  latitude: number;
  longitude: number;
};

// Auto
export type Car = {
  id: string;
  name: string;
  category: string;
  manufacturer: string;
  image?: string;
};

// Banden configuratie (per wiel: FL = Front Left, etc.)
export type TyresConfig = {
  compound: 'Dry' | 'Wet';
  tyreSet: number;
  pressureFL: number;
  pressureFR: number;
  pressureRL: number;
  pressureRR: number;
};

// Elektronica
export type ElectronicsConfig = {
  tc1: number;          // Traction Control 1
  tc2: number;          // Traction Control 2 (Cut)
  abs: number;          // Anti-lock Braking System
  engineMap: number;    // Engine map (vermogen)
};

// Mechanische grip
export type MechanicalConfig = {
  antiRollBarFront: number;
  antiRollBarRear: number;
  brakeBias: number;        // % naar voor
  brakePower: number;       // %
  diffPreload: number;      // Nm
  steeringRatio: number;
};

// Dempers
export type DampersConfig = {
  bumpFL: number;
  bumpFR: number;
  bumpRL: number;
  bumpRR: number;
  reboundFL: number;
  reboundFR: number;
  reboundRL: number;
  reboundRR: number;
};

// Aerodynamica
export type AeroConfig = {
  rideHeightFront: number;  // mm
  rideHeightRear: number;   // mm
  splitter: number;         // clicks
  rearWing: number;         // clicks
  brakeDuctsFront: number;  // clicks
  brakeDuctsRear: number;   // clicks
};

// Uitlijning
export type AlignmentConfig = {
  camberFL: number;   // graden (negatief)
  camberFR: number;
  camberRL: number;
  camberRR: number;
  toeFL: number;      // graden
  toeFR: number;
  toeRL: number;
  toeRR: number;
  casterLF: number;   // graden
  casterRF: number;
};

// Volledige setup (gebaseerd op ACC - Assetto Corsa Competizione)
export type Setup = {
  id: string;
  carId: string;
  circuitId?: string;
  name: string;             // bv. "Spa Quali", "Zandvoort Race"
  createdAt: string;
  tyres: TyresConfig;
  electronics: ElectronicsConfig;
  mechanical: MechanicalConfig;
  dampers: DampersConfig;
  aero: AeroConfig;
  alignment: AlignmentConfig;
  notes?: string;
  photos?: string[];        // lokale file URIs (via expo-camera)
};

// Actieve sessie - een lopende rit die nog niet afgesloten is
// Wordt bewaard in AsyncStorage zodat hij app-herstart overleeft
export type ActiveSession = {
  id: string;
  circuitId: string;
  carId: string;
  setupId: string;
  startedAt: string;        // ISO timestamp van aanvang
  weather: {
    temperature: number;
    humidity: number;
    windSpeed: number;
    description: string;
    icon: string;
  } | null;
  notes: string;
  // Foto's zitten op Setup-niveau, niet op sessie-niveau
};

// Afgesloten sessie (opgeslagen in json-server History)
export type Session = {
  id: string;
  circuitId: string;
  carId: string;
  setupId: string;
  date: string;
  weather?: {
    temperature: number;
    humidity: number;
    windSpeed: number;
    description: string;
    icon?: string;
  };
  photos?: string[];
  notes?: string;
};

// Eenheden voorkeuren
export type UnitPreferences = {
  pressure: 'psi' | 'bar';
  temperature: 'celsius' | 'fahrenheit';
};
