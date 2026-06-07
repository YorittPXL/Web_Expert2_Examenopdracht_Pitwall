// Startpagina met auth-check
// Controleert of de gebruiker ingelogd is en stuurt door naar
// de juiste plek (login of de app)

import { useEffect, useContext } from 'react';
import { StyleSheet, View, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { PitWallContext } from '../providers/PitWallContext';
import colors from '../theme/colors';

export default function IndexScreen() {
  const context = useContext(PitWallContext);
  const router = useRouter();

  // Zodra de auth-check klaar is, navigeer naar de juiste plek
  useEffect(() => {
    if (!context || context.isLoading) return;

    if (context.isLoggedIn) {
      router.replace('/(drawer)/(tabs)/sessions');
    } else {
      router.replace('/(auth)/landing');
    }
  }, [context?.isLoggedIn, context?.isLoading]);

  // Toon een laad-indicator terwijl we checken
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.accent} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundBase,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
