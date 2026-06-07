// Saved Setups scherm - Drawer item
// Overzicht van alle opgeslagen setups, gegroepeerd per auto.
// Bereikbaar via het zijmenu (drawer) - zo hoef je niet eerst
// door de Garage-tab te navigeren om een setup terug te vinden.

import { useState, useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import { StyleSheet, Text, View, SectionList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getCars, getSetupsByCar } from '../../services/api';
import { loadData, saveData } from '../../services/storage';
import SetupCard from '../../components/SetupCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import colors from '../../theme/colors';
import typography from '../../theme/typography';
import spacing from '../../theme/spacing';
import type { Car, Setup } from '../../types';

// Een sectie is één auto met zijn setups
type SetupSection = {
  car: Car;
  data: Setup[];
};

export default function SavedScreen() {
  const router = useRouter();
  const [sections, setSections] = useState<SetupSection[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // useFocusEffect herlaadt de data telkens dit drawer-scherm geopend wordt
  useFocusEffect(
    useCallback(() => {
      loadAllSetups();
    }, [])
  );

  async function loadAllSetups() {
    setIsLoading(true);
    setError(null);
    try {
      // Auto's ophalen
      let cars = await getCars();
      if (cars.length === 0) {
        const cached = await loadData<Car[]>('cached_cars');
        if (cached && cached.length > 0) {
          cars = cached;
        } else {
          setError('No cars found. Make sure json-server is running.');
          return;
        }
      }

      // Per auto de setups ophalen en combineren in secties
      const result: SetupSection[] = [];
      for (const car of cars) {
        let setups = await getSetupsByCar(car.id);
        if (setups.length === 0) {
          const cached = await loadData<Setup[]>(`cached_setups_${car.id}`);
          if (cached) setups = cached;
        } else {
          // Cache bijwerken met verse data
          await saveData(`cached_setups_${car.id}`, setups);
        }
        // Alleen auto's tonen die minstens één setup hebben
        if (setups.length > 0) {
          result.push({ car, data: setups });
        }
      }

      setSections(result);
    } catch (err) {
      console.log('Fout bij laden saved setups:', err);
      // Volledige offline fallback: laad alles uit cache
      const cachedCars = await loadData<Car[]>('cached_cars') ?? [];
      const result: SetupSection[] = [];
      for (const car of cachedCars) {
        const cached = await loadData<Setup[]>(`cached_setups_${car.id}`);
        if (cached && cached.length > 0) {
          result.push({ car, data: cached });
        }
      }
      if (result.length > 0) {
        setSections(result);
      } else {
        setError('Could not load setups. Check your connection.');
      }
    } finally {
      setIsLoading(false);
    }
  }

  if (isLoading) return <LoadingSpinner message="Loading setups..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadAllSetups} />;

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        initialNumToRender={10}
        windowSize={3}
        stickySectionHeadersEnabled={false}
        // Pagina-titel bovenaan
        ListHeaderComponent={
          <View>
            <Text style={styles.title}>Saved Setups</Text>
            <Text style={styles.subtitle}>All your setups, grouped by car.</Text>
          </View>
        }
        // Auto-naam als sectie-header
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <View style={styles.sectionHeaderLeft}>
              <View style={styles.carIconSmall}>
                <Ionicons name="car-sport" size={16} color={colors.accent} />
              </View>
              <Text style={styles.sectionHeaderText}>{section.car.name}</Text>
            </View>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{section.car.category}</Text>
            </View>
          </View>
        )}
        // Setup kaart
        renderItem={({ item }) => (
          <SetupCard
            setup={item}
            onPress={() => router.push(`/(drawer)/(tabs)/garage/setup/${item.id}` as any)}
          />
        )}
        // Leeg-state wanneer er nog geen setups zijn
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="construct-outline" size={48} color={colors.foregroundMuted} />
            <Text style={styles.emptyTitle}>No Saved Setups</Text>
            <Text style={styles.emptyText}>
              Go to Garage, select a car and start a session to create setups.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundBase,
  },
  listContent: {
    padding: spacing.base,
    paddingBottom: spacing['3xl'],
  },
  title: {
    fontFamily: 'Inter-Bold',
    fontSize: typography.sizes['2xl'],
    color: colors.foreground,
    marginTop: spacing.sm,
  },
  subtitle: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.sm,
    color: colors.foregroundMuted,
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
    marginTop: spacing.base,
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
  },
  carIconSmall: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: colors.backgroundElevated,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.borderDefault,
  },
  sectionHeaderText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes.base,
    color: colors.foreground,
  },
  categoryBadge: {
    backgroundColor: colors.accentGlow,
    borderRadius: 4,
    paddingVertical: 2,
    paddingHorizontal: 8,
  },
  categoryText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 10,
    color: colors.accent,
    letterSpacing: 0.5,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing['3xl'],
    paddingHorizontal: spacing.xl,
  },
  emptyTitle: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes.lg,
    color: colors.foreground,
    marginTop: spacing.base,
  },
  emptyText: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.sm,
    color: colors.foregroundMuted,
    marginTop: spacing.sm,
    textAlign: 'center',
    lineHeight: 20,
  },
});
