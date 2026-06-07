// Setup Editor scherm
// Hier kan de gebruiker een auto-setup bekijken en bewerken
// De setup is ingedeeld in 6 categorieen (geinspireerd op ACC)
// Dit is het diepste scherm in de stack navigatie: Garage -> Auto -> Setup

import { useState, useEffect, useContext } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  Pressable,
  Alert,
  Share,
  Image,
} from 'react-native';
import { useLocalSearchParams, Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { getSetup, updateSetup } from '../../../../../services/api';
import { saveData, loadData } from '../../../../../services/storage';
import LoadingSpinner from '../../../../../components/LoadingSpinner';
import ErrorMessage from '../../../../../components/ErrorMessage';
import BrakeBiasSlider from '../../../../../components/BrakeBiasSlider';
import TireModal from '../../../../../components/TireModal';
import { PitWallContext } from '../../../../../providers/PitWallContext';
import colors from '../../../../../theme/colors';
import typography from '../../../../../theme/typography';
import spacing from '../../../../../theme/spacing';
import type { Setup } from '../../../../../types';

// De 6 setup-categorieen zoals in ACC
const CATEGORIES = ['Tyres', 'Electronics', 'Mechanical', 'Dampers', 'Aero', 'Alignment'] as const;
type Category = typeof CATEGORIES[number];

export default function SetupEditorScreen() {
  const { setupId } = useLocalSearchParams<{ setupId: string }>();
  const router = useRouter();

  // Eigen terug-knop: navigeer gericht naar het auto-detailscherm van deze setup.
  // We gebruiken hier bewust geen router.back(): dit scherm is bereikbaar vanuit
  // zowel de Garage- als de Sessions-tab, en router.back() zou je dan naar het
  // verkeerde tabblad kunnen sturen. Door op de carId van de setup te navigeren
  // kom je altijd op de juiste plek in de Garage-flow terecht.
  function goBack() {
    if (setup?.carId) {
      router.replace(`/(drawer)/(tabs)/garage/${setup.carId}`);
    } else {
      router.replace('/(drawer)/(tabs)/garage');
    }
  }
  // Eenheden-voorkeur ophalen uit de context (PSI of Bar)
  const context = useContext(PitWallContext);
  const pressureUnit = context?.units.pressure ?? 'psi';

  const [setup, setSetup] = useState<Setup | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<Category>('Tyres');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadSetup();
  }, [setupId]);

  async function loadSetup() {
    if (!setupId) return;
    setIsLoading(true);
    setError(null);

    try {
      const data = await getSetup(setupId);
      if (!data) {
        // Server gaf niks terug -> probeer cache
        const cached = await loadData<Setup>(`cached_setup_${setupId}`);
        if (cached) {
          setSetup(cached);
        } else {
          setError('Setup not found.');
        }
        return;
      }
      setSetup(data);
      // Cache opslaan voor offline gebruik
      await saveData(`cached_setup_${setupId}`, data);
    } catch (err) {
      // Server niet bereikbaar -> probeer cache
      const cached = await loadData<Setup>(`cached_setup_${setupId}`);
      if (cached) {
        setSetup(cached);
      } else {
        setError('Could not load setup. No cached data available.');
      }
    } finally {
      setIsLoading(false);
    }
  }

  // Setup waarde aanpassen
  function updateValue(category: string, field: string, value: string) {
    if (!setup) return;

    const numValue = parseFloat(value);
    if (isNaN(numValue) && value !== '' && value !== '-') return;

    setSetup({
      ...setup,
      [category]: {
        ...(setup as any)[category],
        [field]: value === '' || value === '-' ? value : numValue,
      },
    });
  }

  // Foto toevoegen aan de setup via camera
  // Foto's worden opgeslagen in het setup-object zelf zodat ze altijd mee zijn
  async function takePhoto() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Camera access is needed to take photos.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.7, allowsEditing: true });
    if (!result.canceled && result.assets[0] && setup) {
      const newPhotos = [...(setup.photos ?? []), result.assets[0].uri];
      const updated = { ...setup, photos: newPhotos };
      setSetup(updated);
      // Direct opslaan zodat foto's niet verloren gaan bij navigeren
      await updateSetup(updated.id, { photos: newPhotos });
      await saveData(`cached_setup_${updated.id}`, updated);
    }
  }

  // Foto kiezen uit de galerij
  async function pickPhoto() {
    const result = await ImagePicker.launchImageLibraryAsync({ quality: 0.7, allowsEditing: true });
    if (!result.canceled && result.assets[0] && setup) {
      const newPhotos = [...(setup.photos ?? []), result.assets[0].uri];
      const updated = { ...setup, photos: newPhotos };
      setSetup(updated);
      await updateSetup(updated.id, { photos: newPhotos });
      await saveData(`cached_setup_${updated.id}`, updated);
    }
  }

  // Foto verwijderen
  async function removePhoto(index: number) {
    if (!setup) return;
    const newPhotos = (setup.photos ?? []).filter((_, i) => i !== index);
    const updated = { ...setup, photos: newPhotos };
    setSetup(updated);
    await updateSetup(updated.id, { photos: newPhotos });
    await saveData(`cached_setup_${updated.id}`, updated);
  }

  // Setup opslaan naar de server
  async function handleSave() {
    if (!setup) return;
    setIsSaving(true);

    try {
      await updateSetup(setup.id, setup);
      Alert.alert('Saved', 'Setup has been saved successfully.');
    } catch (err) {
      Alert.alert('Error', 'Could not save setup.');
    } finally {
      setIsSaving(false);
    }
  }

  // Setup delen via het native deelscherm
  async function handleShare() {
    if (!setup) return;

    // Genereer een volledig overzicht van de setup
    const line = '─────────────────────';
    const message = [
      `PitWall Setup - ${setup.name}`,
      `Created: ${new Date(setup.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`,
      ``,
      `${line}`,
      `TYRES`,
      `${line}`,
      `Compound : ${setup.tyres.compound || '-'}`,
      `Tyre Set : ${setup.tyres.tyreSet}`,
      `Pressure : FL ${setup.tyres.pressureFL} | FR ${setup.tyres.pressureFR}`,
      `           RL ${setup.tyres.pressureRL} | RR ${setup.tyres.pressureRR}`,
      ``,
      `${line}`,
      `ELECTRONICS`,
      `${line}`,
      `TC1       : ${setup.electronics.tc1}`,
      `TC2 (Cut) : ${setup.electronics.tc2}`,
      `ABS       : ${setup.electronics.abs}`,
      `Engine Map: ${setup.electronics.engineMap}`,
      ``,
      `${line}`,
      `MECHANICAL`,
      `${line}`,
      `ARB Front : ${setup.mechanical.antiRollBarFront}`,
      `ARB Rear  : ${setup.mechanical.antiRollBarRear}`,
      `Brake Bias: ${setup.mechanical.brakeBias}%`,
      `Brake Pwr : ${setup.mechanical.brakePower}%`,
      `Diff Pre  : ${setup.mechanical.diffPreload} Nm`,
      `Steering  : ${setup.mechanical.steeringRatio}`,
      ``,
      `${line}`,
      `DAMPERS`,
      `${line}`,
      `Bump   : FL ${setup.dampers.bumpFL} | FR ${setup.dampers.bumpFR}`,
      `         RL ${setup.dampers.bumpRL} | RR ${setup.dampers.bumpRR}`,
      `Rebound: FL ${setup.dampers.reboundFL} | FR ${setup.dampers.reboundFR}`,
      `         RL ${setup.dampers.reboundRL} | RR ${setup.dampers.reboundRR}`,
      ``,
      `${line}`,
      `AERO`,
      `${line}`,
      `Ride Height: F ${setup.aero.rideHeightFront}mm | R ${setup.aero.rideHeightRear}mm`,
      `Splitter   : ${setup.aero.splitter}`,
      `Rear Wing  : ${setup.aero.rearWing}`,
      `Brake Ducts: F ${setup.aero.brakeDuctsFront} | R ${setup.aero.brakeDuctsRear}`,
      ``,
      `${line}`,
      `ALIGNMENT`,
      `${line}`,
      `Camber: FL ${setup.alignment.camberFL} | FR ${setup.alignment.camberFR}`,
      `        RL ${setup.alignment.camberRL} | RR ${setup.alignment.camberRR}`,
      `Toe   : FL ${setup.alignment.toeFL} | FR ${setup.alignment.toeFR}`,
      `        RL ${setup.alignment.toeRL} | RR ${setup.alignment.toeRR}`,
      `Caster: L ${setup.alignment.casterLF} | R ${setup.alignment.casterRF}`,
      setup.notes ? `\n${line}\nNOTES\n${line}\n${setup.notes}` : '',
      ``,
      `${line}`,
      `Shared via PitWall`,
    ].filter(Boolean).join('\n');

    try {
      await Share.share({ message });
    } catch (err) {
      console.log('Fout bij delen:', err);
    }
  }

  if (isLoading) return <LoadingSpinner message="Loading setup..." />;
  if (error || !setup) return <ErrorMessage message={error || 'Setup not found.'} onRetry={loadSetup} />;

  // Render een invoerveld voor een setup-parameter
  function renderField(label: string, category: string, field: string, unit?: string) {
    const value = (setup as any)[category]?.[field];

    return (
      <View style={styles.fieldRow} key={field}>
        <Text style={styles.fieldLabel}>{label}</Text>
        <View style={styles.fieldInput}>
          <TextInput
            style={styles.input}
            value={String(value ?? '')}
            onChangeText={(text) => updateValue(category, field, text)}
            keyboardType="numeric"
            placeholderTextColor={colors.foregroundSubtle}
          />
          {unit && <Text style={styles.unit}>{unit}</Text>}
        </View>
      </View>
    );
  }

  // Render de velden per categorie
  function renderCategoryContent() {
    if (!setup) return null;
    switch (activeCategory) {
      case 'Tyres':
        return (
          <View>
            {/* Compound: tekstveld (Dry / Wet), geen numeriek toetsenbord */}
            <View style={styles.fieldRow}>
              <Text style={styles.fieldLabel}>Compound</Text>
              <TextInput
                style={styles.input}
                value={String(setup.tyres.compound ?? '')}
                onChangeText={(text) => updateValue('tyres', 'compound', text)}
                keyboardType="default"
                autoCapitalize="words"
                placeholderTextColor={colors.foregroundSubtle}
                placeholder="Dry / Wet"
              />
            </View>
            {renderField('Tyre Set', 'tyres', 'tyreSet')}
            {/* Druk-eenheid label boven de TireModal */}
            <View style={styles.pressureUnitRow}>
              <Text style={styles.pressureUnitLabel}>
                Pressures ({pressureUnit.toUpperCase()})
              </Text>
            </View>
            {/* TireModal: geanimeerde top-down auto met klikbare banden */}
            <TireModal
              tyres={setup.tyres}
              pressureUnit={pressureUnit}
              onUpdate={(field, value) => updateValue('tyres', field, String(value))}
            />
          </View>
        );
      case 'Electronics':
        return (
          <View>
            {renderField('TC1 (Traction)', 'electronics', 'tc1', 'clicks')}
            {renderField('TC2 (Cut)', 'electronics', 'tc2', 'clicks')}
            {renderField('ABS', 'electronics', 'abs', 'clicks')}
            {renderField('Engine Map', 'electronics', 'engineMap')}
          </View>
        );
      case 'Mechanical':
        return (
          <View>
            {renderField('ARB Front', 'mechanical', 'antiRollBarFront', 'clicks')}
            {renderField('ARB Rear', 'mechanical', 'antiRollBarRear', 'clicks')}
            {/* BrakeBiasSlider: geanimeerde slider met auto-icoontje */}
            <BrakeBiasSlider
              value={setup.mechanical.brakeBias}
              min={46.0}
              max={70.0}
              step={0.2}
              onValueChange={(val) => {
                if (!setup) return;
                setSetup({
                  ...setup,
                  mechanical: { ...setup.mechanical, brakeBias: val },
                });
              }}
            />
            <View style={{ height: spacing.md }} />
            {renderField('Brake Power', 'mechanical', 'brakePower', '%')}
            {renderField('Diff Preload', 'mechanical', 'diffPreload', 'Nm')}
            {renderField('Steering Ratio', 'mechanical', 'steeringRatio')}
          </View>
        );
      case 'Dampers':
        return (
          <View>
            {renderField('Bump FL', 'dampers', 'bumpFL', 'clicks')}
            {renderField('Bump FR', 'dampers', 'bumpFR', 'clicks')}
            {renderField('Bump RL', 'dampers', 'bumpRL', 'clicks')}
            {renderField('Bump RR', 'dampers', 'bumpRR', 'clicks')}
            {renderField('Rebound FL', 'dampers', 'reboundFL', 'clicks')}
            {renderField('Rebound FR', 'dampers', 'reboundFR', 'clicks')}
            {renderField('Rebound RL', 'dampers', 'reboundRL', 'clicks')}
            {renderField('Rebound RR', 'dampers', 'reboundRR', 'clicks')}
          </View>
        );
      case 'Aero':
        return (
          <View>
            {renderField('Ride Height Front', 'aero', 'rideHeightFront', 'mm')}
            {renderField('Ride Height Rear', 'aero', 'rideHeightRear', 'mm')}
            {renderField('Splitter', 'aero', 'splitter', 'clicks')}
            {renderField('Rear Wing', 'aero', 'rearWing', 'clicks')}
            {renderField('Brake Ducts F', 'aero', 'brakeDuctsFront', 'clicks')}
            {renderField('Brake Ducts R', 'aero', 'brakeDuctsRear', 'clicks')}
          </View>
        );
      case 'Alignment':
        return (
          <View>
            {renderField('Camber FL', 'alignment', 'camberFL', '°')}
            {renderField('Camber FR', 'alignment', 'camberFR', '°')}
            {renderField('Camber RL', 'alignment', 'camberRL', '°')}
            {renderField('Camber RR', 'alignment', 'camberRR', '°')}
            {renderField('Toe FL', 'alignment', 'toeFL', '°')}
            {renderField('Toe FR', 'alignment', 'toeFR', '°')}
            {renderField('Toe RL', 'alignment', 'toeRL', '°')}
            {renderField('Toe RR', 'alignment', 'toeRR', '°')}
            {renderField('Caster LF', 'alignment', 'casterLF', '°')}
            {renderField('Caster RF', 'alignment', 'casterRF', '°')}
          </View>
        );
    }
  }

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: setup.name,
          // Eigen terug-knop links in de header
          headerLeft: () => (
            <Pressable onPress={goBack} style={styles.backButton} hitSlop={10}>
              <Ionicons name="chevron-back" size={24} color={colors.accent} />
            </Pressable>
          ),
        }}
      />

      {/* Categorie tabs bovenaan */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabBar}
        contentContainerStyle={styles.tabBarContent}
      >
        {CATEGORIES.map((cat) => (
          <Pressable
            key={cat}
            style={[styles.tab, activeCategory === cat && styles.tabActive]}
            onPress={() => setActiveCategory(cat)}
          >
            <Text style={[styles.tabText, activeCategory === cat && styles.tabTextActive]}>
              {cat}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Setup velden */}
      <ScrollView style={styles.content} contentContainerStyle={styles.contentInner}>
        {renderCategoryContent()}

        {/* Notities veld */}
        <View style={styles.notesSection}>
          <Text style={styles.notesLabel}>Notes</Text>
          <TextInput
            style={styles.notesInput}
            value={setup.notes || ''}
            onChangeText={(text) => setSetup({ ...setup, notes: text })}
            placeholder="Add notes about this setup..."
            placeholderTextColor={colors.foregroundSubtle}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Foto's sectie - referentiefoto's voor deze setup */}
        <View style={styles.photosSection}>
          <Text style={styles.notesLabel}>Reference Photos</Text>
          <Text style={styles.photosHint}>
            Add photos to document how this setup was achieved.
          </Text>
          <View style={styles.photoButtons}>
            <Pressable style={styles.photoButton} onPress={takePhoto}>
              <Ionicons name="camera-outline" size={18} color={colors.accent} />
              <Text style={styles.photoButtonText}>Camera</Text>
            </Pressable>
            <Pressable style={styles.photoButton} onPress={pickPhoto}>
              <Ionicons name="images-outline" size={18} color={colors.accent} />
              <Text style={styles.photoButtonText}>Gallery</Text>
            </Pressable>
          </View>
          {(setup.photos ?? []).length > 0 && (
            <View style={styles.photoGrid}>
              {(setup.photos ?? []).map((uri, index) => (
                <View key={index} style={styles.photoWrapper}>
                  <Image source={{ uri }} style={styles.photo} />
                  {/* Verwijder-knop rechtsboven op de foto */}
                  <Pressable
                    style={styles.removePhoto}
                    onPress={() => removePhoto(index)}
                  >
                    <Ionicons name="close-circle" size={20} color={colors.error} />
                  </Pressable>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Opslaan en delen knoppen */}
        <View style={styles.actionRow}>
          <Pressable
            style={[styles.saveButton, isSaving && styles.saveButtonDisabled]}
            onPress={handleSave}
            disabled={isSaving}
          >
            <Text style={styles.saveButtonText}>
              {isSaving ? 'Saving...' : 'Save Setup'}
            </Text>
          </Pressable>

          {/* Share knop - deelt de setup via het native deelscherm */}
          <Pressable style={styles.shareButton} onPress={handleShare}>
            <Ionicons name="share-outline" size={20} color={colors.accent} />
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundBase,
  },
  backButton: {
    paddingRight: spacing.sm,
  },
  tabBar: {
    maxHeight: 48,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderDefault,
  },
  tabBarContent: {
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
  },
  tab: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.base,
    marginHorizontal: 2,
    borderRadius: 8,
  },
  tabActive: {
    backgroundColor: colors.accent,
  },
  tabText: {
    fontFamily: 'Inter-Medium',
    fontSize: typography.sizes.sm,
    color: colors.foregroundMuted,
  },
  tabTextActive: {
    color: colors.foreground,
  },
  content: {
    flex: 1,
  },
  contentInner: {
    padding: spacing.base,
    paddingBottom: spacing['3xl'],
  },
  fieldRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 10,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.borderDefault,
  },
  fieldLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: typography.sizes.sm,
    color: colors.foreground,
    flex: 1,
  },
  fieldInput: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    backgroundColor: colors.inputBackground,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 6,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    fontSize: typography.sizes.sm,
    fontFamily: 'Inter',
    color: colors.foreground,
    width: 80,
    textAlign: 'center',
  },
  unit: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.xs,
    color: colors.foregroundMuted,
    marginLeft: spacing.sm,
    width: 36,
  },
  pressureUnitRow: {
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  pressureUnitLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: typography.sizes.sm,
    color: colors.foregroundMuted,
  },
  notesSection: {
    marginTop: spacing.xl,
  },
  notesLabel: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes.base,
    color: colors.foreground,
    marginBottom: spacing.sm,
  },
  notesInput: {
    backgroundColor: colors.inputBackground,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 8,
    padding: spacing.md,
    fontSize: typography.sizes.sm,
    fontFamily: 'Inter',
    color: colors.foreground,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  photosSection: {
    marginTop: spacing.xl,
  },
  photosHint: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.xs,
    color: colors.foregroundMuted,
    marginTop: 2,
    marginBottom: spacing.md,
  },
  photoButtons: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  photoButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderRadius: 10,
    padding: spacing.md,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.borderDefault,
  },
  photoButtonText: {
    fontFamily: 'Inter-Medium',
    fontSize: typography.sizes.sm,
    color: colors.accent,
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  photoWrapper: {
    position: 'relative',
  },
  photo: {
    width: 96,
    height: 96,
    borderRadius: 10,
    backgroundColor: colors.surface,
  },
  removePhoto: {
    position: 'absolute',
    top: -6,
    right: -6,
  },
  actionRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.xl,
  },
  saveButton: {
    flex: 1,
    backgroundColor: colors.accent,
    borderRadius: 8,
    padding: spacing.base,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  shareButton: {
    backgroundColor: colors.surface,
    borderRadius: 8,
    padding: spacing.base,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.borderAccent,
    width: 52,
  },
  saveButtonText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes.base,
    color: colors.foreground,
  },
});
