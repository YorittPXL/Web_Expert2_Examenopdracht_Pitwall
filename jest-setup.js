// Globale Jest setup
// Mockt native modules die niet beschikbaar zijn in de testomgeving (Node).

// AsyncStorage mocken met de officiele mock van de library.
// Zie: https://react-native-async-storage.github.io/async-storage/docs/advanced/jest
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

// Demp console.log tijdens het testen.
// Onze services loggen bewust fouten (bv. offline-situaties die we testen);
// die meldingen maken de testoutput onnodig rommelig. In de echte app blijft
// het loggen gewoon werken - dit geldt enkel tijdens de tests.
jest.spyOn(console, 'log').mockImplementation(() => {});
