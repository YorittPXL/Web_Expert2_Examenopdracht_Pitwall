module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // Reanimated plugin moet altijd als LAATSTE staan in de plugins array
      // Zie: https://docs.swmansion.com/react-native-reanimated/docs/fundamentals/getting-started
      'react-native-reanimated/plugin',
    ],
  };
};
