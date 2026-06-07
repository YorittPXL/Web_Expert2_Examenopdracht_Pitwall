// Actieve sessie detail scherm
// Toont alle info van een lopende sessie: auto, weersnapshot, en de gekoppelde setup.
// Bereikbaar via het Garage-overzicht wanneer je op een live sessie klikt.

import { useState, useEffect, useContext } from 'react';
import { StyleSheet, Text, View, ScrollView, Pressable, Alert } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { getCar, getSetup } from '../../../../../services/api';
import { loadData } from '../../../../../services/storage';
import { PitWallContext } from '../../../../../providers/PitWallContext';
import LoadingSpinner from '../../../../../components/LoadingSpinner';
import ErrorMessage from '../../../../../components/ErrorMessage';
import colors from '../../../../../theme/colors';
import typography from '../../../../../theme/typography';
import spacing from '../../../../../theme/spacing';
import type { Car, Setup } from '../../../../../types';

export default function SessionDetailScreen() {
  const { sessionId } = useLocalSearchParams<{ sessionId: string }>();
  const router = useRouter();
  const context = useContext(PitWallContext);

  // Zoek de actieve sessie op in de context
  const session = context?.activeSessions.find((s) => s.id === sessionId) ?? null;

  const [car, setCar] = useState<Car | null>(null);
  const [setup, setSetup] = useState<Setup | null>(null);
  const [circuitName, setCircuitName] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (session) {
      loadSessionData();
    } else {
      setError('Session not found or already ended.');
      setIsLoading(false);
    }
  }, [sessionId]);

  async function loadSessionData() {
    setIsLoading(true);
    setError(null);
    try {
      // Auto en setup tegelijk ophalen
      const [carData, setupData] = await Promise.all([
        getCar(session!.carId),
        getSetup(session!.setupId),
      ]);
      setCar(carData);
      setSetup(setupData);

      // Circuit naam opzoeken via de gecachede circuits lijst
      const cachedCircuits = await loadData<{ id: string; name: string }[]>('cached_circuits');
      const found = cachedCircuits?.find((c) => c.id === session!.circuitId);
      setCircuitName(found?.name ?? session!.circuitId);
    } catch (err) {
      console.log('Fout bij laden sessie data:', err);
      setError('Could not load session data. Check your connection.');
    } finally {
      setIsLoading(false);
    }
  }

  // Eigen terug-knop: navigeer gericht naar het Garage-overzicht.
  // Dit scherm wordt geopend vanuit de Garage-index (de live-sessie-kaart),
  // dus daar horen we ook naar terug te keren. We gebruiken router.replace
  // in plaats van router.back() zodat we niet per ongeluk naar een ander
  // tabblad springen.
  function goBack() {
    router.replace('/(drawer)/(tabs)/garage');
  }

  // Sessie beëindigen via de context
  async function handleEndSession() {
    Alert.alert(
      'End Session',
      'Are you sure you want to end this session? It will be saved to History.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'End Session',
          style: 'destructive',
          onPress: async () => {
            await context?.endSession(session!.id);
            router.replace('/(drawer)/(tabs)/garage' as any);
          },
        },
      ]
    );
  }

  if (isLoading) return <LoadingSpinner message="Loading session..." />;
  if (error || !session) return <ErrorMessage message={error || 'Session not found.'} onRetry={loadSessionData} />;

  // Starttijd opmaken voor weergave
  const startedAt = new Date(session.startedAt);
  const startTimeStr = startedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const startDateStr = startedAt.toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });

  // Weersinformatie bepalen
  const weather = session.weather;

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      {/* Stel de header in, met een eigen terug-knop links */}
      <Stack.Screen
        options={{
          title: car?.name ?? 'Live Session',
          headerLeft: () => (
            <Pressable onPress={goBack} style={styles.backButton} hitSlop={10}>
              <Ionicons name="chevron-back" size={24} color={colors.accent} />
            </Pressable>
          ),
        }}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>

        {/* Live indicator banner */}
        <View style={styles.liveBanner}>
          <View style={styles.liveDot} />
          <View style={styles.liveBannerCenter}>
            <Text style={styles.liveBannerText}>Live Session</Text>
            {circuitName ? (
              <View style={styles.liveBannerCircuit}>
                <Ionicons name="flag-outline" size={11} color={colors.success} />
                <Text style={styles.liveBannerCircuitText}>{circuitName}</Text>
              </View>
            ) : null}
          </View>
          <Text style={styles.liveTime}>{startTimeStr} · {startDateStr}</Text>
        </View>

        {/* Auto info */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="car-sport" size={18} color={colors.accent} />
            <Text style={styles.cardTitle}>Car</Text>
          </View>
          {car ? (
            <View style={styles.carRow}>
              <View style={styles.carIconBox}>
                <Ionicons name="car-sport" size={32} color={colors.accent} />
              </View>
              <View style={styles.carInfo}>
                <Text style={styles.carName}>{car.name}</Text>
                <View style={styles.carMeta}>
                  <View style={styles.categoryBadge}>
                    <Text style={styles.categoryText}>{car.category}</Text>
                  </View>
                  <Text style={styles.manufacturer}>{car.manufacturer}</Text>
                </View>
              </View>
            </View>
          ) : (
            <Text style={styles.muted}>Car info unavailable</Text>
          )}
        </View>

        {/* Weersnapshot */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="partly-sunny-outline" size={18} color={colors.accent} />
            <Text style={styles.cardTitle}>Weather at Session Start</Text>
          </View>
          {weather ? (
            <View style={styles.weatherGrid}>
              <View style={styles.weatherItem}>
                <Ionicons name="thermometer-outline" size={20} color={colors.foregroundMuted} />
                <Text style={styles.weatherValue}>{weather.temperature}°C</Text>
                <Text style={styles.weatherLabel}>Temperature</Text>
              </View>
              <View style={styles.weatherItem}>
                <Ionicons name="water-outline" size={20} color={colors.foregroundMuted} />
                <Text style={styles.weatherValue}>{weather.humidity}%</Text>
                <Text style={styles.weatherLabel}>Humidity</Text>
              </View>
              <View style={styles.weatherItem}>
                <Ionicons name="navigate-outline" size={20} color={colors.foregroundMuted} />
                <Text style={styles.weatherValue}>{weather.windSpeed} km/h</Text>
                <Text style={styles.weatherLabel}>Wind</Text>
              </View>
              <View style={styles.weatherItem}>
                <Ionicons name="cloudy-outline" size={20} color={colors.foregroundMuted} />
                <Text style={styles.weatherValue} numberOfLines={1}>{weather.description}</Text>
                <Text style={styles.weatherLabel}>Conditions</Text>
              </View>
            </View>
          ) : (
            <View style={styles.noWeatherRow}>
              <Ionicons name="cloud-offline-outline" size={20} color={colors.foregroundMuted} />
              <Text style={styles.muted}>No weather data available</Text>
            </View>
          )}
        </View>

        {/* Gekoppelde setup */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="construct-outline" size={18} color={colors.accent} />
            <Text style={styles.cardTitle}>Active Setup</Text>
          </View>
          {setup ? (
            <View>
              <Text style={styles.setupName}>{setup.name}</Text>
              {setup.notes ? (
                <Text style={styles.setupNotes} numberOfLines={3}>{setup.notes}</Text>
              ) : null}
              {/* Knop om de volledige setup-editor te openen */}
              <Pressable
                style={styles.openSetupButton}
                onPress={() => router.push(`/(drawer)/(tabs)/garage/setup/${setup.id}` as any)}
              >
                <Ionicons name="settings-outline" size={16} color={colors.backgroundBase} />
                <Text style={styles.openSetupButtonText}>View / Edit Setup</Text>
              </Pressable>
            </View>
          ) : (
            <Text style={styles.muted}>Setup info unavailable</Text>
          )}
        </View>

        {/* Sessie-notities */}
        {session.notes ? (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="document-text-outline" size={18} color={colors.accent} />
              <Text style={styles.cardTitle}>Notes</Text>
            </View>
            <Text style={styles.notesText}>{session.notes}</Text>
          </View>
        ) : null}

        {/* Sessie beëindigen */}
        <Pressable style={styles.endSessionButton} onPress={handleEndSession}>
          <Ionicons name="close-circle-outline" size={20} color={colors.error} />
          <Text style={styles.endSessionText}>End Session</Text>
        </Pressable>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.backgroundBase,
  },
  backButton: {
    paddingRight: spacing.sm,
  },
  scrollContent: {
    padding: spacing.base,
    paddingBottom: spacing['3xl'],
  },
  // Live banner bovenaan
  liveBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(74,222,128,0.08)',
    borderRadius: 12,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.base,
    marginBottom: spacing.base,
    borderWidth: 1,
    borderColor: 'rgba(74,222,128,0.3)',
    gap: spacing.sm,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.success,
  },
  liveBannerCenter: {
    flex: 1,
    gap: 2,
  },
  liveBannerText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes.sm,
    color: colors.success,
  },
  liveBannerCircuit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  liveBannerCircuitText: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.xs,
    color: colors.success,
    opacity: 0.8,
  },
  liveTime: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.xs,
    color: colors.foregroundMuted,
  },
  // Info kaarten
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.base,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderDefault,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  cardTitle: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes.sm,
    color: colors.foreground,
    letterSpacing: 0.3,
  },
  // Auto
  carRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  carIconBox: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: colors.backgroundElevated,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.borderDefault,
  },
  carInfo: {
    flex: 1,
  },
  carName: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes.base,
    color: colors.foreground,
  },
  carMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
    gap: spacing.sm,
  },
  categoryBadge: {
    backgroundColor: colors.accentGlow,
    borderRadius: 4,
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  categoryText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 10,
    color: colors.accent,
    letterSpacing: 0.5,
  },
  manufacturer: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.sm,
    color: colors.foregroundMuted,
  },
  // Weer
  weatherGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  weatherItem: {
    width: '47%',
    alignItems: 'center',
    backgroundColor: colors.backgroundElevated,
    borderRadius: 10,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    gap: 4,
  },
  weatherValue: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes.base,
    color: colors.foreground,
    textAlign: 'center',
  },
  weatherLabel: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.xs,
    color: colors.foregroundMuted,
  },
  noWeatherRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  // Setup
  setupName: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes.base,
    color: colors.foreground,
    marginBottom: spacing.sm,
  },
  setupNotes: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.sm,
    color: colors.foregroundMuted,
    marginBottom: spacing.md,
    fontStyle: 'italic',
    lineHeight: 20,
  },
  openSetupButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
    borderRadius: 10,
    paddingVertical: spacing.md,
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  openSetupButtonText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes.sm,
    color: colors.backgroundBase,
  },
  // Notities
  notesText: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.sm,
    color: colors.foregroundMuted,
    lineHeight: 20,
  },
  // Sessie beëindigen
  endSessionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingVertical: spacing.md,
    borderWidth: 1,
    borderColor: colors.error,
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  endSessionText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes.sm,
    color: colors.error,
  },
  muted: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.sm,
    color: colors.foregroundMuted,
  },
});
