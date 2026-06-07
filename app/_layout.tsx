// Root layout van de applicatie
// Hier laden we het lettertype in, configureren we de SafeAreaProvider,
// en wrappen we alles in de PitWallContext provider.

import { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { Slot } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as Font from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { PitWallProvider } from '../providers/PitWallContext';
import colors from '../theme/colors';

// Houd het splash screen zichtbaar totdat we klaar zijn met laden
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  // Lettertype inladen met useFonts hook
  const [fontsLoaded, fontError] = Font.useFonts({
    'Inter': require('../assets/fonts/Inter-Regular.ttf'),
    'Inter-Medium': require('../assets/fonts/Inter-Medium.ttf'),
    'Inter-SemiBold': require('../assets/fonts/Inter-SemiBold.ttf'),
    'Inter-Bold': require('../assets/fonts/Inter-Bold.ttf'),
  });

  // useEffect: verberg het splash screen zodra fonts geladen zijn
  // We houden de splash bewust nog even zichtbaar (minimaal ~1 seconde),
  // anders flitst hij voorbij omdat de fonts lokaal staan en instant laden.
  useEffect(() => {
    if (fontsLoaded || fontError) {
      const timer = setTimeout(() => {
        SplashScreen.hideAsync();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [fontsLoaded, fontError]);

  // Toon niets zolang fonts nog niet geladen zijn
  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor={colors.backgroundBase} />
      <PitWallProvider>
        <Slot />
      </PitWallProvider>
    </SafeAreaProvider>
  );
}
