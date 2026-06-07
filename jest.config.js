module.exports = {
  preset: 'jest-expo',
  // Globale setup: mockt native modules (zoals AsyncStorage) voor de tests.
  setupFiles: ['./jest-setup.js'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@sentry/react-native|native-base|react-native-svg)',
  ],
  // Bepaal van welke bron-bestanden de coverage gemeten wordt.
  // We meten de testbare logica (services + utils) en het login-scherm.
  collectCoverageFrom: [
    'services/**/*.ts',
    'utils/**/*.ts',
    'app/**/login.tsx',
  ],
  // Minimaal 70% coverage; de test faalt automatisch als we daaronder zakken.
  coverageThreshold: {
    global: {
      statements: 70,
      branches: 70,
      functions: 70,
      lines: 70,
    },
  },
};
