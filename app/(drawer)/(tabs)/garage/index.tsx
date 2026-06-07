// Garage overzicht scherm
// Toont een lijst van alle beschikbare auto's uit de json-server
// Bij het klikken op een auto navigeer je naar het detail scherm

import { useState, useEffect, useContext } from 'react';
import {
  StyleSheet, Text, View, FlatList, Pressable,
  Modal, TextInput, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getCars, getSetup, getCircuits, createCar, deleteCar, getSetupsByCar, deleteSetup } from '../../../../services/api';
import { saveData, loadData } from '../../../../services/storage';
import { PitWallContext } from '../../../../providers/PitWallContext';
import LoadingSpinner from '../../../../components/LoadingSpinner';
import ErrorMessage from '../../../../components/ErrorMessage';
import colors from '../../../../theme/colors';
import typography from '../../../../theme/typography';
import spacing from '../../../../theme/spacing';
import type { Car } from '../../../../types';

export default function GarageOverviewScreen() {
  const router = useRouter();
  const context = useContext(PitWallContext);

  const [cars, setCars] = useState<Car[]>([]);
  const [setupNames, setSetupNames] = useState<Record<string, string>>({});
  const [circuitNames, setCircuitNames] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal staat
  const [modalVisible, setModalVisible] = useState(false);
  const [newCarName, setNewCarName] = useState('');
  const [newCarManufacturer, setNewCarManufacturer] = useState('');
  const [newCarCategory, setNewCarCategory] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadCars();
  }, []);

  useEffect(() => {
    loadSessionNames();
  }, [context?.activeSessions]);

  async function loadSessionNames() {
    const sessions = context?.activeSessions ?? [];
    const names: Record<string, string> = {};
    const circuits: Record<string, string> = {};

    for (const session of sessions) {
      if (!names[session.setupId]) {
        const setup = await getSetup(session.setupId);
        if (setup) names[session.setupId] = setup.name;
      }
      if (!circuits[session.circuitId]) {
        const cached = await loadData<{ id: string; name: string }[]>('cached_circuits');
        const found = cached?.find((c) => c.id === session.circuitId);
        if (found) circuits[session.circuitId] = found.name;
      }
    }

    setSetupNames(names);
    setCircuitNames(circuits);
  }

  async function loadCars() {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getCars();
      if (data.length === 0) {
        const cached = await loadData<Car[]>('cached_cars');
        if (cached && cached.length > 0) {
          setCars(cached);
        } else {
          setError('No cars found. Make sure json-server is running.');
        }
      } else {
        setCars(data);
        await saveData('cached_cars', data);
      }
    } catch (err) {
      console.log('Fout bij laden autos:', err);
      const cached = await loadData<Car[]>('cached_cars');
      if (cached && cached.length > 0) {
        setCars(cached);
      } else {
        setError('Could not load cars. Check your connection.');
      }
    } finally {
      setIsLoading(false);
    }
  }

  // Nieuwe auto aanmaken en toevoegen aan de lijst
  async function handleAddCar() {
    const name = newCarName.trim();
    const manufacturer = newCarManufacturer.trim();

    if (!name) {
      Alert.alert('Missing Name', 'Enter the full car name.');
      return;
    }
    if (!manufacturer) {
      Alert.alert('Missing Manufacturer', 'Enter the manufacturer name.');
      return;
    }
    if (!newCarCategory.trim()) {
      Alert.alert('Missing Class', 'Enter a class (e.g. GT3, GT4, TCR).');
      return;
    }

    setIsSaving(true);
    try {
      const created = await createCar({ name, manufacturer, category: newCarCategory });
      if (!created) {
        Alert.alert('Error', 'Could not add car. Is json-server running?');
        return;
      }
      setCars((prev) => [...prev, created]);
      // Reset formulier en sluit modal
      setNewCarName('');
      setNewCarManufacturer('');
      setNewCarCategory('GT3');
      setModalVisible(false);
    } catch {
      Alert.alert('Error', 'Could not add car.');
    } finally {
      setIsSaving(false);
    }
  }

  // Auto verwijderen inclusief alle gekoppelde setups
  async function handleDeleteCar(car: Car) {
    Alert.alert(
      'Delete Car',
      `Delete "${car.name}"? All setups linked to this car will also be deleted.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              // Eerst alle setups van deze auto ophalen en verwijderen
              const setups = await getSetupsByCar(car.id);
              await Promise.all(setups.map((s) => deleteSetup(s.id)));
              // Dan de auto zelf verwijderen
              await deleteCar(car.id);
              setCars((prev) => prev.filter((c) => c.id !== car.id));
            } catch {
              Alert.alert('Error', 'Could not delete car. Is json-server running?');
            }
          },
        },
      ]
    );
  }

  if (isLoading) return <LoadingSpinner message="Loading garage..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadCars} />;

  function renderCarItem({ item }: { item: Car }) {
    return (
      <Pressable
        style={styles.carCard}
        onPress={() => router.push(`/(drawer)/(tabs)/garage/${item.id}`)}
      >
        <View style={styles.carIcon}>
          <Ionicons name="car-sport" size={32} color={colors.accent} />
        </View>
        <View style={styles.carInfo}>
          <Text style={styles.carName}>{item.name}</Text>
          <View style={styles.carMeta}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{item.category}</Text>
            </View>
            <Text style={styles.manufacturer}>{item.manufacturer}</Text>
          </View>
        </View>
        <Pressable
          style={styles.deleteCarButton}
          onPress={(e) => { e.stopPropagation(); handleDeleteCar(item); }}
          hitSlop={8}
        >
          <Ionicons name="trash-outline" size={18} color={colors.error} />
        </Pressable>
      </Pressable>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={cars}
        renderItem={renderCarItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        initialNumToRender={5}
        windowSize={3}
        ListHeaderComponent={
          <View>
            {/* Actieve sessies bovenaan */}
            {(context?.activeSessions ?? []).length > 0 && (
              <View style={styles.activeSection}>
                <Text style={styles.activeSectionTitle}>
                  <Ionicons name="radio" size={14} color={colors.success} /> Live Sessions
                </Text>
                {(context?.activeSessions ?? []).map((session) => {
                  const car = cars.find((c) => c.id === session.carId);
                  const setupName = setupNames[session.setupId] ?? 'Loading...';
                  const circuitName = circuitNames[session.circuitId] ?? session.circuitId;
                  const temp = session.weather?.temperature;
                  const desc = session.weather?.description;

                  return (
                    <Pressable
                      key={session.id}
                      style={styles.liveSessionCard}
                      onPress={() => router.push(`/(drawer)/(tabs)/garage/session/${session.id}` as any)}
                    >
                      <View style={styles.liveHeader}>
                        <View style={styles.liveDot} />
                        <Text style={styles.liveCarName}>{car?.name ?? session.carId}</Text>
                        <Ionicons name="chevron-forward" size={18} color={colors.foregroundMuted} />
                      </View>
                      <View style={styles.liveRow}>
                        <Ionicons name="flag-outline" size={13} color={colors.foregroundMuted} />
                        <Text style={styles.liveDetail}>{circuitName}</Text>
                      </View>
                      <View style={styles.liveRow}>
                        <Ionicons name="construct-outline" size={13} color={colors.foregroundMuted} />
                        <Text style={styles.liveDetail}>{setupName}</Text>
                      </View>
                      {temp != null && (
                        <View style={styles.liveRow}>
                          <Ionicons name="partly-sunny-outline" size={13} color={colors.foregroundMuted} />
                          <Text style={styles.liveDetail}>{temp}°C - {desc}</Text>
                        </View>
                      )}
                    </Pressable>
                  );
                })}
              </View>
            )}

            {/* Titel + Add Car knop naast elkaar */}
            <View style={styles.titleRow}>
              <Text style={styles.title}>Your Cars</Text>
              <Pressable style={styles.addCarButton} onPress={() => setModalVisible(true)}>
                <Ionicons name="add" size={18} color={colors.backgroundBase} />
                <Text style={styles.addCarButtonText}>Add Car</Text>
              </Pressable>
            </View>
          </View>
        }
      />

      {/* Modal: auto toevoegen */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalSheet}>
            {/* Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Car</Text>
              <Pressable onPress={() => setModalVisible(false)} hitSlop={8}>
                <Ionicons name="close" size={22} color={colors.foregroundMuted} />
              </Pressable>
            </View>

            {/* Naam */}
            <Text style={styles.fieldLabel}>Full Car Name</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Ferrari 296 GT3"
              placeholderTextColor={colors.foregroundSubtle}
              value={newCarName}
              onChangeText={setNewCarName}
            />

            {/* Merk */}
            <Text style={styles.fieldLabel}>Manufacturer</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Ferrari"
              placeholderTextColor={colors.foregroundSubtle}
              value={newCarManufacturer}
              onChangeText={setNewCarManufacturer}
            />

            {/* Klasse: vrij tekstveld (GT3, GT4, TCR, ...) */}
            <Text style={styles.fieldLabel}>Class</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. GT3, GT4, TCR, Cup..."
              placeholderTextColor={colors.foregroundSubtle}
              value={newCarCategory}
              onChangeText={setNewCarCategory}
              autoCapitalize="characters"
            />

            {/* Bevestigen */}
            <Pressable
              style={[styles.confirmButton, isSaving && styles.confirmButtonDisabled]}
              onPress={handleAddCar}
              disabled={isSaving}
            >
              <Text style={styles.confirmButtonText}>
                {isSaving ? 'Saving...' : 'Add to Garage'}
              </Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>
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
    paddingBottom: spacing['3xl'],
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.base,
    marginTop: spacing.sm,
  },
  title: {
    fontFamily: 'Inter-Bold',
    fontSize: typography.sizes['2xl'],
    color: colors.foreground,
  },
  addCarButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.accent,
    borderRadius: 10,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  addCarButtonText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes.sm,
    color: colors.backgroundBase,
  },
  activeSection: {
    marginBottom: spacing.xl,
  },
  activeSectionTitle: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes.sm,
    color: colors.success,
    marginBottom: spacing.md,
  },
  liveSessionCard: {
    backgroundColor: 'rgba(74,222,128,0.06)',
    borderRadius: 14,
    padding: spacing.base,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(74,222,128,0.25)',
  },
  liveHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.success,
  },
  liveCarName: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes.base,
    color: colors.foreground,
    flex: 1,
  },
  liveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  liveDetail: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.sm,
    color: colors.foregroundMuted,
  },
  carCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.base,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderDefault,
  },
  deleteCarButton: {
    padding: spacing.sm,
  },
  carIcon: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: colors.backgroundElevated,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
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
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: colors.backgroundElevated,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: spacing.xl,
    paddingBottom: spacing['3xl'],
    borderTopWidth: 1,
    borderColor: colors.borderDefault,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
  },
  modalTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: typography.sizes.xl,
    color: colors.foreground,
  },
  fieldLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: typography.sizes.sm,
    color: colors.foregroundMuted,
    marginBottom: spacing.xs,
    marginTop: spacing.md,
  },
  input: {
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
  confirmButton: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  confirmButtonDisabled: {
    opacity: 0.5,
  },
  confirmButtonText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes.base,
    color: colors.backgroundBase,
  },
});
