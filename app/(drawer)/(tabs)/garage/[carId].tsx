// Auto detail scherm
// Toont de info van een auto en alle beschikbare setups ervoor.
// Als er een actieve sessie loopt voor deze auto, worden ook de sessie-foto's
// en de gekoppelde setup getoond.

import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, FlatList, Alert, TextInput, Pressable, Keyboard } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getCar, getSetupsByCar, deleteSetup, createSetup } from '../../../../services/api';
import { saveData, loadData } from '../../../../services/storage';
import SetupCard from '../../../../components/SetupCard';
import LoadingSpinner from '../../../../components/LoadingSpinner';
import ErrorMessage from '../../../../components/ErrorMessage';
import colors from '../../../../theme/colors';
import typography from '../../../../theme/typography';
import spacing from '../../../../theme/spacing';
import type { Car, Setup } from '../../../../types';

export default function CarDetailScreen() {
  // Haal de carId op uit de URL parameters
  const { carId } = useLocalSearchParams<{ carId: string }>();
  const router = useRouter();

  const [car, setCar] = useState<Car | null>(null);
  const [setups, setSetups] = useState<Setup[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newSetupName, setNewSetupName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  // Luister naar toetsenbord events om de inputbalk omhoog te schuiven
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', (e) => {
      setKeyboardHeight(e.endCoordinates.height);
    });
    const hide = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardHeight(0);
    });
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  // Data ophalen wanneer het scherm geladen wordt
  useEffect(() => {
    loadCarData();
  }, [carId]);

  async function loadCarData() {
    if (!carId) return;

    setIsLoading(true);
    setError(null);

    try {
      // Haal de auto info en de setups tegelijk op
      const [carData, setupsData] = await Promise.all([
        getCar(carId),
        getSetupsByCar(carId),
      ]);

      if (!carData) {
        // Geen data -> probeer cache
        const cachedCar = await loadData<Car>(`cached_car_${carId}`);
        const cachedSetups = await loadData<Setup[]>(`cached_setups_${carId}`);
        if (cachedCar) {
          setCar(cachedCar);
          setSetups(cachedSetups || []);
        } else {
          setError('Car not found.');
        }
        return;
      }

      setCar(carData);
      setSetups(setupsData);
      // Cache opslaan voor offline gebruik
      await saveData(`cached_car_${carId}`, carData);
      await saveData(`cached_setups_${carId}`, setupsData);
    } catch (err) {
      // Server niet bereikbaar -> probeer cache
      console.log('Fout bij laden auto data:', err);
      const cachedCar = await loadData<Car>(`cached_car_${carId}`);
      const cachedSetups = await loadData<Setup[]>(`cached_setups_${carId}`);
      if (cachedCar) {
        setCar(cachedCar);
        setSetups(cachedSetups || []);
      } else {
        setError('Could not load car data.');
      }
    } finally {
      setIsLoading(false);
    }
  }

  // Setup verwijderen na bevestiging
  async function handleDeleteSetup(setupId: string, setupName: string) {
    Alert.alert(
      'Delete Setup',
      `Are you sure you want to delete "${setupName}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const ok = await deleteSetup(setupId);
            if (ok) {
              // Verwijder ook uit lokale state zodat de lijst meteen bijwerkt
              setSetups((prev) => prev.filter((s) => s.id !== setupId));
            } else {
              Alert.alert('Error', 'Could not delete setup. Check your connection.');
            }
          },
        },
      ]
    );
  }

  // Nieuwe lege setup aanmaken en meteen openen in de editor
  async function handleAddSetup() {
    const name = newSetupName.trim();
    if (!name) {
      Alert.alert('No Name', 'Enter a name for the setup first.');
      return;
    }
    setIsCreating(true);
    try {
      const created = await createSetup({
        carId: carId!,
        name,
        createdAt: new Date().toISOString(),
        tyres: { compound: '' as any, tyreSet: 0, pressureFL: 0, pressureFR: 0, pressureRL: 0, pressureRR: 0 },
        electronics: { tc1: 0, tc2: 0, abs: 0, engineMap: 0 },
        mechanical: { antiRollBarFront: 0, antiRollBarRear: 0, brakeBias: 0, brakePower: 0, diffPreload: 0, steeringRatio: 0 },
        dampers: { bumpFL: 0, bumpFR: 0, bumpRL: 0, bumpRR: 0, reboundFL: 0, reboundFR: 0, reboundRL: 0, reboundRR: 0 },
        aero: { rideHeightFront: 0, rideHeightRear: 0, splitter: 0, rearWing: 0, brakeDuctsFront: 0, brakeDuctsRear: 0 },
        alignment: { camberFL: 0, camberFR: 0, camberRL: 0, camberRR: 0, toeFL: 0, toeFR: 0, toeRL: 0, toeRR: 0, casterLF: 0, casterRF: 0 },
      });
      if (!created) {
        Alert.alert('Error', 'Could not create setup. Is json-server running?');
        return;
      }
      // Voeg toe aan de lokale lijst en reset het invoerveld
      setSetups((prev) => [...prev, created]);
      setNewSetupName('');
      // Open meteen de setup-editor
      router.push(`/(drawer)/(tabs)/garage/setup/${created.id}`);
    } catch (err) {
      Alert.alert('Error', 'Could not create setup.');
    } finally {
      setIsCreating(false);
    }
  }

  if (isLoading) {
    return <LoadingSpinner message="Loading car details..." />;
  }

  if (error || !car) {
    return <ErrorMessage message={error || 'Car not found.'} onRetry={loadCarData} />;
  }

  return (
    <View style={styles.container}>
      {/* Stel de header-titel in op de naam van de auto */}
      <Stack.Screen options={{ title: car.name }} />

      <FlatList
        data={setups}
        renderItem={({ item }) => (
          <SetupCard
            setup={item}
            onPress={() => router.push(`/(drawer)/(tabs)/garage/setup/${item.id}`)}
            onDelete={() => handleDeleteSetup(item.id, item.name)}
          />
        )}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View>
            {/* Auto info kaart */}
            <View style={styles.carHeader}>
              <View style={styles.carIconLarge}>
                <Ionicons name="car-sport" size={48} color={colors.accent} />
              </View>
              <Text style={styles.carName}>{car.name}</Text>
              <View style={styles.carMeta}>
                <View style={styles.categoryBadge}>
                  <Text style={styles.categoryText}>{car.category}</Text>
                </View>
                <Text style={styles.manufacturer}>{car.manufacturer}</Text>
              </View>
            </View>

            {/* Setups header met teller */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Setups</Text>
              <View style={styles.countBadge}>
                <Text style={styles.countText}>{setups.length}</Text>
              </View>
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="document-outline" size={40} color={colors.foregroundMuted} />
            <Text style={styles.emptyText}>No setups yet for this car.</Text>
          </View>
        }
      />

      {/* Vaste inputbalk onderaan - schuift omhoog met het toetsenbord */}
      <View style={[styles.addSetupBox, { marginBottom: keyboardHeight }]}>
        <View style={styles.addSetupRow}>
          <TextInput
            style={styles.addSetupInput}
            placeholder="New setup name..."
            placeholderTextColor={colors.foregroundSubtle}
            value={newSetupName}
            onChangeText={setNewSetupName}
            returnKeyType="done"
            onSubmitEditing={handleAddSetup}
          />
          <Pressable
            style={[styles.addSetupButton, isCreating && styles.addSetupButtonDisabled]}
            onPress={handleAddSetup}
            disabled={isCreating}
          >
            <Ionicons name="add" size={20} color={colors.backgroundBase} />
          </Pressable>
        </View>
      </View>
    </View>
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
  carHeader: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  carIconLarge: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.borderDefault,
    marginBottom: spacing.md,
  },
  carName: {
    fontFamily: 'Inter-Bold',
    fontSize: typography.sizes['2xl'],
    color: colors.foreground,
  },
  carMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
    gap: spacing.sm,
  },
  categoryBadge: {
    backgroundColor: colors.accentGlow,
    borderRadius: 4,
    paddingVertical: 2,
    paddingHorizontal: 8,
  },
  categoryText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 11,
    color: colors.accent,
    letterSpacing: 0.5,
  },
  manufacturer: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.sm,
    color: colors.foregroundMuted,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
    marginTop: spacing.sm,
  },
  sectionTitle: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes.lg,
    color: colors.foreground,
  },
  countBadge: {
    backgroundColor: colors.accentGlow,
    borderRadius: 10,
    paddingVertical: 2,
    paddingHorizontal: 8,
  },
  countText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes.xs,
    color: colors.accent,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing['3xl'],
  },
  emptyText: {
    fontFamily: 'Inter-Medium',
    fontSize: typography.sizes.base,
    color: colors.foregroundMuted,
    marginTop: spacing.md,
  },
  addSetupBox: {
    borderTopWidth: 1,
    borderTopColor: colors.borderDefault,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    backgroundColor: colors.backgroundBase,
  },
  addSetupRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  addSetupInput: {
    flex: 1,
    backgroundColor: colors.inputBackground,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontFamily: 'Inter',
    fontSize: typography.sizes.sm,
    color: colors.foreground,
  },
  addSetupButton: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addSetupButtonDisabled: {
    opacity: 0.5,
  },
});
