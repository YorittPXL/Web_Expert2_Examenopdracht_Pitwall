// Sessions scherm - Tab 1
// Het startpunt van een race-dag: kies het circuit, laad het weer,
// selecteer een auto + setup en start de sessie.
// Meerdere sessies kunnen tegelijk lopen (bv. 2 auto's bij hetzelfde team).

import { useState, useEffect, useContext } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  Pressable,
  Alert,
  TextInput,
  ScrollView,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { getCircuits, getCars, getSetupsByCar, createSetup } from '../../../services/api';
import { saveData, loadData } from '../../../services/storage';
import { getWeather } from '../../../services/weather';
import type { WeatherData } from '../../../services/weather';
import { PitWallContext } from '../../../providers/PitWallContext';
import WeatherWidget from '../../../components/WeatherWidget';
import LoadingSpinner from '../../../components/LoadingSpinner';
import ErrorMessage from '../../../components/ErrorMessage';
import colors from '../../../theme/colors';
import typography from '../../../theme/typography';
import spacing from '../../../theme/spacing';
import type { Circuit, Car, Setup, ActiveSession } from '../../../types';

export default function SessionsScreen() {
  const context = useContext(PitWallContext);
  const router = useRouter();

  // Circuit + weer
  const [circuits, setCircuits] = useState<Circuit[]>([]);
  const [selectedCircuit, setSelectedCircuit] = useState<Circuit | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [locationStatus, setLocationStatus] = useState<string>('not_asked');

  // Auto + setup picker
  const [cars, setCars] = useState<Car[]>([]);
  const [selectedCar, setSelectedCar] = useState<Car | null>(null);
  const [setups, setSetups] = useState<Setup[]>([]);
  const [selectedSetup, setSelectedSetup] = useState<Setup | null>(null);
  const [newSetupName, setNewSetupName] = useState('');
  const [useNewSetup, setUseNewSetup] = useState(false);

  // Modals
  const [circuitModalVisible, setCircuitModalVisible] = useState(false);
  const [carModalVisible, setCarModalVisible] = useState(false);
  const [setupModalVisible, setSetupModalVisible] = useState(false);

  useEffect(() => {
    loadCircuits();
    loadCars();
  }, []);

  // Setups herladen wanneer een andere auto gekozen wordt
  useEffect(() => {
    if (selectedCar) loadSetupsForCar(selectedCar.id);
  }, [selectedCar]);

  async function loadCircuits() {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getCircuits();
      if (data.length === 0) {
        const cached = await loadData<Circuit[]>('cached_circuits');
        if (cached && cached.length > 0) {
          setCircuits(cached);
        } else {
          setError('No circuits found. Make sure json-server is running.');
        }
      } else {
        setCircuits(data);
        await saveData('cached_circuits', data);
      }
    } catch {
      const cached = await loadData<Circuit[]>('cached_circuits');
      if (cached && cached.length > 0) {
        setCircuits(cached);
      } else {
        setError('Could not load circuits.');
      }
    } finally {
      setIsLoading(false);
    }
  }

  async function loadCars() {
    try {
      const data = await getCars();
      if (data.length > 0) {
        setCars(data);
        await saveData('cached_cars', data);
      } else {
        const cached = await loadData<Car[]>('cached_cars');
        if (cached) setCars(cached);
      }
    } catch {
      const cached = await loadData<Car[]>('cached_cars');
      if (cached) setCars(cached);
    }
  }

  async function loadSetupsForCar(carId: string) {
    try {
      const data = await getSetupsByCar(carId);
      setSetups(data);
      setSelectedSetup(null);
      setUseNewSetup(false);
    } catch {
      const cached = await loadData<Setup[]>(`cached_setups_${carId}`);
      if (cached) setSetups(cached);
    }
  }

  // GPS detectie
  async function detectLocation() {
    setLocationStatus('requesting');
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocationStatus('denied');
        Alert.alert(
          'Location Permission Denied',
          'PitWall needs location access to detect your circuit. Select manually below.'
        );
        return;
      }
      setLocationStatus('loading');
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const userLat = location.coords.latitude;
      const userLon = location.coords.longitude;

      let closestCircuit: Circuit | null = null;
      let closestDistance = Infinity;
      for (const circuit of circuits) {
        const distance = Math.sqrt(
          Math.pow(userLat - circuit.latitude, 2) +
          Math.pow(userLon - circuit.longitude, 2)
        );
        if (distance < closestDistance) {
          closestDistance = distance;
          closestCircuit = circuit;
        }
      }
      if (closestCircuit) {
        setSelectedCircuit(closestCircuit);
        setLocationStatus('found');
        loadWeather(closestCircuit);
      }
    } catch {
      setLocationStatus('error');
      Alert.alert('Location Error', 'Could not get your location. Select a circuit manually.');
    }
  }

  async function loadWeather(circuit: Circuit) {
    setWeatherLoading(true);
    setWeather(null);
    try {
      const data = await getWeather(circuit.latitude, circuit.longitude, circuit.id);
      setWeather(data);
    } catch {
      // Geen crash, WeatherWidget toont fallback
    } finally {
      setWeatherLoading(false);
    }
  }

  function handleCircuitSelect(circuit: Circuit) {
    setSelectedCircuit(circuit);
    loadWeather(circuit);
  }

  // Sessie starten
  async function handleStartSession() {
    if (!selectedCircuit) {
      Alert.alert('No Circuit', 'Please select a circuit first.');
      return;
    }
    if (!selectedCar) {
      Alert.alert('No Car', 'Please select a car.');
      return;
    }
    if (!useNewSetup && !selectedSetup) {
      Alert.alert('No Setup', 'Please select a setup or create a new one.');
      return;
    }
    if (useNewSetup && newSetupName.trim() === '') {
      Alert.alert('No Setup Name', 'Please enter a name for the new setup.');
      return;
    }

    // Blokkeer als dezelfde auto al een actieve sessie heeft
    const alreadyActive = context?.activeSessions.find(
      (s) => s.carId === selectedCar.id
    );
    if (alreadyActive) {
      Alert.alert(
        'Session Already Running',
        `${selectedCar.name} already has an active session. End it first.`
      );
      return;
    }

    let setupId = selectedSetup?.id ?? '';

    // Nieuwe lege setup aanmaken indien gekozen
    if (useNewSetup) {
      const emptySetup = buildEmptySetup(selectedCar.id, selectedCircuit.id, newSetupName.trim());
      const created = await createSetup(emptySetup);
      if (!created) {
        Alert.alert('Error', 'Could not create new setup. Is json-server running?');
        return;
      }
      setupId = created.id;
    }

    await context?.startSession(selectedCircuit.id, selectedCar.id, setupId, weather);

    // Reset de picker zodat de gebruiker een volgende auto kan toevoegen
    setSelectedCar(null);
    setSelectedSetup(null);
    setSetups([]);
    setNewSetupName('');
    setUseNewSetup(false);
  }

  // Sessie beëindigen
  async function handleEndSession(session: ActiveSession, carName: string, circuitName: string) {
    Alert.alert(
      'End Session',
      `End session for ${carName} at ${circuitName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'End & Save',
          onPress: async () => {
            await context?.endSession(session.id);
          },
        },
      ]
    );
  }

  // Helperfunctie: maak een volledig lege setup zodat de gebruiker zelf alle waarden invult
  function buildEmptySetup(carId: string, circuitId: string, name: string) {
    return {
      carId,
      circuitId,
      name,
      createdAt: new Date().toISOString(),
      tyres: { compound: '' as any, tyreSet: 0, pressureFL: 0, pressureFR: 0, pressureRL: 0, pressureRR: 0 },
      electronics: { tc1: 0, tc2: 0, abs: 0, engineMap: 0 },
      mechanical: { antiRollBarFront: 0, antiRollBarRear: 0, brakeBias: 0, brakePower: 0, diffPreload: 0, steeringRatio: 0 },
      dampers: { bumpFL: 0, bumpFR: 0, bumpRL: 0, bumpRR: 0, reboundFL: 0, reboundFR: 0, reboundRL: 0, reboundRR: 0 },
      aero: { rideHeightFront: 0, rideHeightRear: 0, splitter: 0, rearWing: 0, brakeDuctsFront: 0, brakeDuctsRear: 0 },
      alignment: { camberFL: 0, camberFR: 0, camberRL: 0, camberRR: 0, toeFL: 0, toeFR: 0, toeRL: 0, toeRR: 0, casterLF: 0, casterRF: 0 },
    };
  }

  if (isLoading) return <LoadingSpinner message="Loading circuits..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadCircuits} />;

  const activeSessions = context?.activeSessions ?? [];
  const hasActiveSessions = activeSessions.length > 0;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Sessions</Text>

        {/* --- LOPENDE SESSIES --- */}
        {hasActiveSessions && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              <Ionicons name="radio" size={16} color={colors.success} /> Active Sessions
            </Text>
            {activeSessions.map((session) => {
              const car = cars.find((c) => c.id === session.carId);
              const circuit = circuits.find((c) => c.id === session.circuitId);
              const startedAt = new Date(session.startedAt);
              const startTime = startedAt.toLocaleTimeString('en-GB', {
                hour: '2-digit', minute: '2-digit',
              });
              const startDate = startedAt.toLocaleDateString('en-GB', {
                day: 'numeric', month: 'short',
              });
              return (
                <View key={session.id} style={styles.activeSessionCard}>
                  {/* Groene indicator */}
                  <View style={styles.activeSessionHeader}>
                    <View style={styles.liveDot} />
                    <Text style={styles.activeSessionCar}>{car?.name ?? session.carId}</Text>
                    <Text style={styles.activeSessionTime}>{startDate} · {startTime}</Text>
                  </View>
                  <Text style={styles.activeSessionCircuit}>
                    <Ionicons name="flag" size={13} color={colors.foregroundMuted} />
                    {' '}{circuit?.name ?? session.circuitId}
                  </Text>

                  {/* Knop: naar de Garage-tab om setup te bewerken */}
                  <View style={styles.activeSessionActions}>
                    <Pressable
                      style={styles.actionButton}
                      onPress={() => router.push(`/(drawer)/(tabs)/garage/setup/${session.setupId}` as any)}
                    >
                      <Ionicons name="construct-outline" size={16} color={colors.accent} />
                      <Text style={styles.actionButtonText}>View / Edit Setup</Text>
                    </Pressable>
                    <Pressable
                      style={[styles.actionButton, styles.endButton]}
                      onPress={() => handleEndSession(session, car?.name ?? session.carId, circuit?.name ?? session.circuitId)}
                    >
                      <Ionicons name="close-circle-outline" size={16} color={colors.error} />
                      <Text style={[styles.actionButtonText, { color: colors.error }]}>End Session</Text>
                    </Pressable>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* --- CIRCUIT SELECTIE --- */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Circuit</Text>

          {/* GPS knop */}
          <Pressable style={styles.gpsButton} onPress={detectLocation}>
            <Ionicons
              name={locationStatus === 'loading' ? 'hourglass' : 'navigate-outline'}
              size={18}
              color={colors.foreground}
            />
            <Text style={styles.gpsButtonText}>
              {locationStatus === 'loading' ? 'Detecting...' :
               locationStatus === 'found' ? 'Detect Again' : 'Detect Circuit (GPS)'}
            </Text>
          </Pressable>

          {locationStatus === 'denied' && (
            <View style={styles.warningBox}>
              <Ionicons name="warning-outline" size={14} color={colors.warning} />
              <Text style={styles.warningText}>Location denied. Select manually.</Text>
            </View>
          )}

          {/* Dropdown knop voor manuele circuit-keuze */}
          <Pressable style={styles.pickerButton} onPress={() => setCircuitModalVisible(true)}>
            <Ionicons name="flag-outline" size={18} color={colors.foregroundMuted} />
            <Text style={[styles.pickerButtonText, selectedCircuit && { color: colors.foreground }]}>
              {selectedCircuit ? `${selectedCircuit.name} - ${selectedCircuit.country}` : 'Select a circuit...'}
            </Text>
            <Ionicons name="chevron-down" size={16} color={colors.foregroundMuted} />
          </Pressable>
        </View>

        {/* --- WEER --- */}
        {selectedCircuit && (
          <View style={styles.section}>
            {weatherLoading && (
              <View style={styles.weatherLoading}>
                <Text style={styles.weatherLoadingText}>Loading weather...</Text>
              </View>
            )}
            {weather && !weatherLoading && (
              <WeatherWidget
                weather={weather}
                circuitName={selectedCircuit.name}
                temperatureUnit={context?.units.temperature ?? 'celsius'}
              />
            )}
            {!weather && !weatherLoading && (
              <View style={styles.weatherLoading}>
                <Ionicons name="partly-sunny-outline" size={18} color={colors.foregroundMuted} />
                <Text style={styles.weatherLoadingText}>
                  Weather unavailable. Check API key.
                </Text>
              </View>
            )}
          </View>
        )}

        {/* --- AUTO + SETUP PICKER --- */}
        {selectedCircuit && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Start New Session</Text>

            {/* Auto kiezen */}
            <Text style={styles.pickerLabel}>Car</Text>
            <Pressable style={styles.pickerButton} onPress={() => setCarModalVisible(true)}>
              <Ionicons name="car-sport-outline" size={18} color={colors.foregroundMuted} />
              <Text style={[styles.pickerButtonText, selectedCar && { color: colors.foreground }]}>
                {selectedCar ? selectedCar.name : 'Select a car...'}
              </Text>
              <Ionicons name="chevron-down" size={16} color={colors.foregroundMuted} />
            </Pressable>

            {/* Setup kiezen (pas zichtbaar als auto gekozen is) */}
            {selectedCar && (
              <>
                <Text style={styles.pickerLabel}>Setup</Text>
                <Pressable
                  style={styles.pickerButton}
                  onPress={() => setSetupModalVisible(true)}
                >
                  <Ionicons name="construct-outline" size={18} color={colors.foregroundMuted} />
                  <Text style={[styles.pickerButtonText, (selectedSetup || useNewSetup) && { color: colors.foreground }]}>
                    {useNewSetup ? `New: "${newSetupName || '...'}"` :
                     selectedSetup ? selectedSetup.name : 'Select a setup...'}
                  </Text>
                  <Ionicons name="chevron-down" size={16} color={colors.foregroundMuted} />
                </Pressable>

                {/* Naam voor nieuwe setup */}
                {useNewSetup && (
                  <TextInput
                    style={styles.setupNameInput}
                    value={newSetupName}
                    onChangeText={setNewSetupName}
                    placeholder="Setup name (e.g. Spa Quali)"
                    placeholderTextColor={colors.foregroundSubtle}
                    autoFocus
                  />
                )}
              </>
            )}

            {/* Start knop */}
            <Pressable
              style={[
                styles.startButton,
                (!selectedCar || (!selectedSetup && !useNewSetup)) && styles.startButtonDisabled,
              ]}
              onPress={handleStartSession}
              disabled={!selectedCar || (!selectedSetup && !useNewSetup)}
            >
              <Ionicons name="play-circle" size={20} color={colors.foreground} />
              <Text style={styles.startButtonText}>Start Session</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>

      {/* --- MODAL: Circuit kiezen --- */}
      <Modal visible={circuitModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Select Circuit</Text>
            <ScrollView>
              {circuits.map((circuit) => {
                const isSelected = selectedCircuit?.id === circuit.id;
                return (
                  <Pressable
                    key={circuit.id}
                    style={styles.modalItem}
                    onPress={() => {
                      handleCircuitSelect(circuit);
                      setCircuitModalVisible(false);
                    }}
                  >
                    <View>
                      <Text style={[styles.modalItemText, isSelected && { color: colors.accent }]}>
                        {circuit.name}
                      </Text>
                      <Text style={styles.modalItemSub}>{circuit.country}</Text>
                    </View>
                    {isSelected && (
                      <Ionicons name="checkmark-circle" size={20} color={colors.accent} />
                    )}
                  </Pressable>
                );
              })}
            </ScrollView>
            <Pressable style={styles.modalClose} onPress={() => setCircuitModalVisible(false)}>
              <Text style={styles.modalCloseText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* --- MODAL: Auto kiezen --- */}
      <Modal visible={carModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Select Car</Text>
            <ScrollView>
              {cars.map((car) => {
                // Grijs-out als er al een actieve sessie loopt voor deze auto
                const isActive = context?.activeSessions.some((s) => s.carId === car.id);
                return (
                  <Pressable
                    key={car.id}
                    style={[styles.modalItem, isActive && styles.modalItemDisabled]}
                    onPress={() => {
                      if (isActive) return;
                      setSelectedCar(car);
                      setCarModalVisible(false);
                    }}
                  >
                    <View>
                      <Text style={[styles.modalItemText, isActive && { color: colors.foregroundSubtle }]}>
                        {car.name}
                      </Text>
                      {isActive && (
                        <Text style={styles.modalItemSub}>Session already active</Text>
                      )}
                    </View>
                    <View style={styles.categoryBadge}>
                      <Text style={styles.categoryText}>{car.category}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </ScrollView>
            <Pressable style={styles.modalClose} onPress={() => setCarModalVisible(false)}>
              <Text style={styles.modalCloseText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* --- MODAL: Setup kiezen --- */}
      <Modal visible={setupModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Select Setup</Text>
            <ScrollView>
              {/* Bestaande setups */}
              {setups.map((setup) => (
                <Pressable
                  key={setup.id}
                  style={styles.modalItem}
                  onPress={() => {
                    setSelectedSetup(setup);
                    setUseNewSetup(false);
                    setSetupModalVisible(false);
                  }}
                >
                  <Text style={styles.modalItemText}>{setup.name}</Text>
                  <Ionicons name="construct-outline" size={16} color={colors.foregroundMuted} />
                </Pressable>
              ))}
              {/* Optie: lege setup aanmaken */}
              <Pressable
                style={[styles.modalItem, styles.newSetupItem]}
                onPress={() => {
                  setUseNewSetup(true);
                  setSelectedSetup(null);
                  setSetupModalVisible(false);
                }}
              >
                <Text style={[styles.modalItemText, { color: colors.accent }]}>
                  + Create new setup
                </Text>
              </Pressable>
            </ScrollView>
            <Pressable style={styles.modalClose} onPress={() => setSetupModalVisible(false)}>
              <Text style={styles.modalCloseText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundBase,
  },
  scrollContent: {
    padding: spacing.base,
    paddingBottom: spacing['3xl'],
  },
  title: {
    fontFamily: 'Inter-Bold',
    fontSize: typography.sizes['2xl'],
    color: colors.foreground,
    marginTop: spacing.sm,
    marginBottom: spacing.base,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes.base,
    color: colors.foreground,
    marginBottom: spacing.md,
  },
  // GPS
  gpsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  gpsButtonText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes.sm,
    color: colors.foreground,
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(251,191,36,0.1)',
    borderRadius: 8,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  warningText: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.xs,
    color: colors.warning,
  },
  // Weer loading
  weatherLoading: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.base,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    gap: spacing.sm,
  },
  weatherLoadingText: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.sm,
    color: colors.foregroundMuted,
  },
  // Picker knoppen
  pickerLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: typography.sizes.sm,
    color: colors.foregroundMuted,
    marginBottom: spacing.sm,
    marginTop: spacing.sm,
  },
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 10,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    gap: spacing.sm,
  },
  pickerButtonText: {
    flex: 1,
    fontFamily: 'Inter-Medium',
    fontSize: typography.sizes.sm,
    color: colors.foregroundMuted,
  },
  setupNameInput: {
    backgroundColor: colors.inputBackground,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 8,
    padding: spacing.md,
    fontSize: typography.sizes.sm,
    fontFamily: 'Inter',
    color: colors.foreground,
    marginTop: spacing.sm,
  },
  // Start knop
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.success,
    borderRadius: 12,
    padding: spacing.base,
    marginTop: spacing.base,
    gap: spacing.sm,
  },
  startButtonDisabled: {
    opacity: 0.4,
  },
  startButtonText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes.base,
    color: colors.black,
  },
  // Actieve sessie kaarten
  activeSessionCard: {
    backgroundColor: 'rgba(74,222,128,0.06)',
    borderRadius: 14,
    padding: spacing.base,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(74,222,128,0.25)',
  },
  activeSessionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
    gap: spacing.sm,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.success,
  },
  activeSessionCar: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes.base,
    color: colors.foreground,
    flex: 1,
  },
  activeSessionTime: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.xs,
    color: colors.foregroundMuted,
  },
  activeSessionCircuit: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.sm,
    color: colors.foregroundMuted,
    marginBottom: spacing.md,
  },
  activeSessionActions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderRadius: 8,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    gap: 6,
  },
  endButton: {
    borderColor: 'rgba(239,68,68,0.3)',
  },
  actionButtonText: {
    fontFamily: 'Inter-Medium',
    fontSize: typography.sizes.sm,
    color: colors.accent,
  },
  // Modals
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
    maxHeight: '70%',
    borderWidth: 1,
    borderColor: colors.borderDefault,
  },
  modalTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: typography.sizes.lg,
    color: colors.foreground,
    marginBottom: spacing.base,
  },
  modalItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderDefault,
  },
  modalItemDisabled: {
    opacity: 0.4,
  },
  modalItemText: {
    fontFamily: 'Inter-Medium',
    fontSize: typography.sizes.base,
    color: colors.foreground,
  },
  modalItemSub: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.xs,
    color: colors.warning,
    marginTop: 2,
  },
  newSetupItem: {
    borderBottomWidth: 0,
    marginTop: spacing.sm,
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
  modalClose: {
    backgroundColor: colors.surface,
    borderRadius: 10,
    padding: spacing.md,
    alignItems: 'center',
    marginTop: spacing.base,
    borderWidth: 1,
    borderColor: colors.borderDefault,
  },
  modalCloseText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes.base,
    color: colors.foregroundMuted,
  },
});
