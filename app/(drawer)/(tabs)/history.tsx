// History scherm - Tab 3
// Toont afgesloten sessies als volledige samenvatting:
// circuit, auto, setup, weercondities, datum en foto's.
// Een sessie verschijnt hier nadat de gebruiker "End Session" drukt op de Sessions-tab.

import { useState, useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import { StyleSheet, Text, View, FlatList, Image, Pressable, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { getSessions, getCircuits, getCars, getSetup, deleteSession } from '../../../services/api';
import { loadData, saveData } from '../../../services/storage';
import LoadingSpinner from '../../../components/LoadingSpinner';
import colors from '../../../theme/colors';
import typography from '../../../theme/typography';
import spacing from '../../../theme/spacing';
import type { Session, Circuit, Car } from '../../../types';

// Lookup-tabellen zodat we namen kunnen tonen in plaats van ID's
type LookupMaps = {
  circuits: Record<string, string>;  // id -> naam
  cars: Record<string, string>;      // id -> naam
  setups: Record<string, string>;    // id -> naam
};

export default function HistoryScreen() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [maps, setMaps] = useState<LookupMaps>({ circuits: {}, cars: {}, setups: {} });
  const [isLoading, setIsLoading] = useState(true);

  // useFocusEffect herlaadt de data telkens dit tabblad zichtbaar wordt
  useFocusEffect(
    useCallback(() => {
      loadAll();
    }, [])
  );

  async function loadAll() {
    setIsLoading(true);
    try {
      // Alles tegelijk ophalen
      const [sessionData, circuitData, carData] = await Promise.all([
        getSessions(),
        getCircuits(),
        getCars(),
      ]);

      // Fallback naar cache als server niet reageert
      let sessions = sessionData;
      let circuits = circuitData;
      let cars = carData;

      if (sessions.length === 0) {
        const cached = await loadData<Session[]>('cached_history');
        if (cached) sessions = cached;
      } else {
        // Cache bijwerken met de verse data
        await saveData('cached_history', sessions);
      }
      if (circuits.length === 0) {
        const cached = await loadData<Circuit[]>('cached_circuits');
        if (cached) circuits = cached;
      }
      if (cars.length === 0) {
        const cached = await loadData<Car[]>('cached_cars');
        if (cached) cars = cached;
      }

      // Bouw opzoek-objecten
      const circuitMap: Record<string, string> = {};
      for (const c of circuits) circuitMap[c.id] = c.name;

      const carMap: Record<string, string> = {};
      for (const c of cars) carMap[c.id] = c.name;

      // Setup-namen ophalen per unieke setupId, met cache als fallback
      const setupMap: Record<string, string> = {};
      const cachedSetupMap = await loadData<Record<string, string>>('cached_history_setup_names') ?? {};
      const uniqueSetupIds = [...new Set(sessions.map((s) => s.setupId))];
      for (const id of uniqueSetupIds) {
        const setup = await getSetup(id);
        if (setup) {
          setupMap[id] = setup.name;
        } else if (cachedSetupMap[id]) {
          setupMap[id] = cachedSetupMap[id];
        }
      }
      await saveData('cached_history_setup_names', setupMap);

      // Nieuwste sessies bovenaan
      const sorted = [...sessions].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      );

      setSessions(sorted);
      setMaps({ circuits: circuitMap, cars: carMap, setups: setupMap });
    } catch (err) {
      console.log('Fout bij laden history:', err);
      // Volledige offline fallback
      const cachedSessions = await loadData<Session[]>('cached_history');
      const cachedCircuits = await loadData<Circuit[]>('cached_circuits');
      const cachedCars = await loadData<Car[]>('cached_cars');
      const cachedSetupMap = await loadData<Record<string, string>>('cached_history_setup_names') ?? {};

      const circuitMap: Record<string, string> = {};
      for (const c of cachedCircuits ?? []) circuitMap[c.id] = c.name;
      const carMap: Record<string, string> = {};
      for (const c of cachedCars ?? []) carMap[c.id] = c.name;

      const sorted = [...(cachedSessions ?? [])].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      );
      setSessions(sorted);
      setMaps({ circuits: circuitMap, cars: carMap, setups: cachedSetupMap });
    } finally {
      setIsLoading(false);
    }
  }

  // Alle sessies verwijderen na bevestiging
  async function handleClearHistory() {
    Alert.alert(
      'Clear History',
      'This will permanently delete all sessions from your history. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            // Verwijder elke sessie één voor één
            await Promise.all(sessions.map((s) => deleteSession(s.id)));
            setSessions([]);
          },
        },
      ]
    );
  }

  if (isLoading) return <LoadingSpinner message="Loading history..." />;

  function renderSessionItem({ item }: { item: Session }) {
    const date = new Date(item.date).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
    const time = new Date(item.date).toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const circuitName = maps.circuits[item.circuitId] ?? item.circuitId;
    const carName = maps.cars[item.carId] ?? item.carId;
    const setupName = maps.setups[item.setupId] ?? item.setupId;

    return (
      <View style={styles.sessionCard}>
        {/* Datum rechtsboven */}
        <Text style={styles.sessionDate}>{date} · {time}</Text>

        {/* Circuit naam */}
        <View style={styles.circuitRow}>
          <Ionicons name="flag" size={14} color={colors.accent} />
          <Text style={styles.circuitName} numberOfLines={1}>{circuitName}</Text>
        </View>

        <View style={styles.divider} />

        {/* Auto */}
        <View style={styles.detailItem}>
          <Ionicons name="car-sport-outline" size={13} color={colors.foregroundMuted} />
          <Text style={styles.detailText} numberOfLines={1}>{carName}</Text>
        </View>

        {/* Setup */}
        <View style={styles.detailItem}>
          <Ionicons name="construct-outline" size={13} color={colors.foregroundMuted} />
          <Text style={styles.detailText} numberOfLines={1}>{setupName}</Text>
        </View>

        {/* Weercondities: op twee regels zodat het niet overloopt */}
        {item.weather && (
          <View style={styles.weatherBlock}>
            <View style={styles.detailItem}>
              <Ionicons name="thermometer-outline" size={13} color={colors.foregroundMuted} />
              <Text style={styles.detailText}>
                {item.weather.temperature}°C - {item.weather.description}
              </Text>
            </View>
            <View style={styles.detailItem}>
              <Ionicons name="water-outline" size={13} color={colors.foregroundMuted} />
              <Text style={styles.detailText}>
                {item.weather.humidity}% humidity · {item.weather.windSpeed} m/s wind
              </Text>
            </View>
          </View>
        )}

        {/* Notities */}
        {item.notes ? (
          <Text style={styles.notes} numberOfLines={2}>{item.notes}</Text>
        ) : null}

        {/* Foto-thumbnails */}
        {item.photos && item.photos.length > 0 && (
          <View style={styles.photoRow}>
            {item.photos.slice(0, 4).map((uri, i) => (
              <Image key={i} source={{ uri }} style={styles.thumbnail} />
            ))}
            {item.photos.length > 4 && (
              <View style={styles.morePhotos}>
                <Text style={styles.morePhotosText}>+{item.photos.length - 4}</Text>
              </View>
            )}
          </View>
        )}
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <FlatList
        data={sessions}
        renderItem={renderSessionItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        initialNumToRender={8}
        windowSize={3}
        ListHeaderComponent={
          <View>
            <View style={styles.titleRow}>
              <Text style={styles.title}>History</Text>
              {/* Alleen tonen als er sessies zijn */}
              {sessions.length > 0 && (
                <Pressable style={styles.clearButton} onPress={handleClearHistory}>
                  <Ionicons name="trash-outline" size={14} color={colors.error} />
                  <Text style={styles.clearButtonText}>Clear All</Text>
                </Pressable>
              )}
            </View>
            <Text style={styles.subtitle}>Your completed sessions.</Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="time-outline" size={48} color={colors.foregroundMuted} />
            <Text style={styles.emptyTitle}>No Sessions Yet</Text>
            <Text style={styles.emptyText}>
              Start a session on the Sessions tab. When you end it, the summary appears here.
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
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  title: {
    fontFamily: 'Inter-Bold',
    fontSize: typography.sizes['2xl'],
    color: colors.foreground,
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(239,68,68,0.08)',
    borderRadius: 8,
    paddingVertical: 5,
    paddingHorizontal: spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.2)',
  },
  clearButtonText: {
    fontFamily: 'Inter-Medium',
    fontSize: typography.sizes.xs,
    color: colors.error,
  },
  subtitle: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.sm,
    color: colors.foregroundMuted,
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  sessionCard: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: spacing.base,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderDefault,
  },
  sessionDate: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.xs,
    color: colors.foregroundMuted,
    marginBottom: spacing.xs,
  },
  circuitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: spacing.sm,
  },
  circuitName: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes.base,
    color: colors.foreground,
    flex: 1,
  },
  divider: {
    height: 1,
    backgroundColor: colors.borderDefault,
    marginBottom: spacing.sm,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  detailText: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.sm,
    color: colors.foregroundMuted,
    flex: 1,
  },
  weatherBlock: {
    marginTop: spacing.xs,
  },
  notes: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.sm,
    color: colors.foregroundSubtle,
    fontStyle: 'italic',
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
  },
  photoRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  thumbnail: {
    width: 56,
    height: 56,
    borderRadius: 8,
    backgroundColor: colors.backgroundElevated,
  },
  morePhotos: {
    width: 56,
    height: 56,
    borderRadius: 8,
    backgroundColor: colors.backgroundElevated,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.borderDefault,
  },
  morePhotosText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes.sm,
    color: colors.foregroundMuted,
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
