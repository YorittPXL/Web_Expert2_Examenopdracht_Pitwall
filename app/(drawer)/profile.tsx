// Profiel scherm
// Toont het coureurs- of engineer-profiel van de ingelogde gebruiker
// Bereikbaar via de Drawer navigator (zijmenu)
// Stats worden opgehaald uit de json-server en de lokale opslag

import { useContext, useState, useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { PitWallContext } from '../../providers/PitWallContext';
import { getCars } from '../../services/api';
import { loadData } from '../../services/storage';
import colors from '../../theme/colors';
import typography from '../../theme/typography';
import spacing from '../../theme/spacing';

export default function ProfileScreen() {
  const context = useContext(PitWallContext);

  // Actieve sessies direct uit context lezen - altijd up-to-date
  const sessionCount = context?.activeSessions.length ?? 0;

  // Setups en foto's worden geladen vanuit de lokale cache
  const [carCount, setCarCount] = useState(0);
  const [setupCount, setSetupCount] = useState(0);
  const [photoCount, setPhotoCount] = useState(0);

  // Stats laden bij het openen van het scherm
  useEffect(() => {
    loadStats();
  }, []);

  async function loadStats() {
    try {
      // Auto's tellen
      const cars = await getCars();
      setCarCount(cars.length);

      // Setups en foto's tellen via de gecachede setup-data
      // Foto's zitten op setup.photos (niet meer per auto apart)
      let setups = 0;
      let total = 0;
      for (const car of cars) {
        const cached = await loadData<{ photos?: string[] }[]>(`cached_setups_${car.id}`);
        if (cached) {
          setups += cached.length;
          for (const setup of cached) {
            total += setup.photos?.length ?? 0;
          }
        }
      }
      setSetupCount(setups);
      setPhotoCount(total);
    } catch (err) {
      console.log('Fout bij laden stats:', err);
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <View style={styles.content}>
        {/* Avatar */}
        <View style={styles.avatar}>
          <Ionicons name="person" size={48} color={colors.accent} />
        </View>

        {/* Gebruikersnaam */}
        <Text style={styles.username}>{context?.loggedUser || 'Unknown'}</Text>
        <Text style={styles.role}>Driver / Engineer</Text>

        {/* Statistieken in een 2x2 grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{sessionCount}</Text>
            <Text style={styles.statLabel}>Active Sessions</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{carCount}</Text>
            <Text style={styles.statLabel}>Cars</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{setupCount}</Text>
            <Text style={styles.statLabel}>Setups</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{photoCount}</Text>
            <Text style={styles.statLabel}>Photos</Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundBase,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    paddingTop: spacing['3xl'],
    padding: spacing.xl,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.borderAccent,
  },
  username: {
    fontFamily: 'Inter-Bold',
    fontSize: typography.sizes['2xl'],
    color: colors.foreground,
    marginTop: spacing.base,
  },
  role: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.sm,
    color: colors.foregroundMuted,
    marginTop: spacing.xs,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: spacing['2xl'],
    gap: spacing.md,
    width: '100%',
  },
  statBox: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingVertical: spacing.lg,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    width: '47%',
  },
  statNumber: {
    fontFamily: 'Inter-Bold',
    fontSize: typography.sizes['2xl'],
    color: colors.accent,
  },
  statLabel: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.xs,
    color: colors.foregroundMuted,
    marginTop: 4,
  },
  hint: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.sm,
    color: colors.foregroundSubtle,
    marginTop: spacing.xl,
    textAlign: 'center',
  },
});
