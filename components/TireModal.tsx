// TireModal component - geanimeerde modal voor bandeninstellingen
// Toont een top-down weergave van de auto, bij het tikken op een band
// opent een modal met een vloeiende schaal-animatie

import { useState } from 'react';
import { StyleSheet, Text, View, Pressable, TextInput, Modal, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  Easing,
} from 'react-native-reanimated';
import { psiToBar, barToPsi } from '../utils/units';
import colors from '../theme/colors';
import typography from '../theme/typography';
import spacing from '../theme/spacing';
import type { TyresConfig } from '../types';

// Breedte van de detail-modal - schaalt mee met het scherm
// Op smalle toestellen (bv. iPhone SE, 320px) zou een vaste 280px te krap worden;
// daarom plafonneren we op 280 maar laten we altijd marge aan beide kanten.
const SCREEN_WIDTH = Dimensions.get('window').width;
const MODAL_WIDTH = Math.min(280, SCREEN_WIDTH - spacing.xl * 2);

type TirePosition = 'FL' | 'FR' | 'RL' | 'RR';

type TireModalProps = {
  tyres: TyresConfig;
  // Welke eenheid de gebruiker gekozen heeft in Settings
  pressureUnit?: 'psi' | 'bar';
  onUpdate: (field: string, value: number) => void;
};

export default function TireModal({ tyres, pressureUnit = 'psi', onUpdate }: TireModalProps) {
  // Welke band is geselecteerd (of null als modal dicht is)
  const [selectedTire, setSelectedTire] = useState<TirePosition | null>(null);

  // Shared values voor de modal-animatie
  const modalScale = useSharedValue(0);
  const modalOpacity = useSharedValue(0);

  // Open de modal met een schaal-animatie
  function openModal(position: TirePosition) {
    setSelectedTire(position);
    // Animatie: van klein naar normaal formaat
    modalScale.value = withSpring(1, {
      damping: 12,
      stiffness: 180,
    });
    modalOpacity.value = withTiming(1, {
      duration: 200,
      easing: Easing.out(Easing.ease),
    });
  }

  // Sluit de modal met een terug-schaal-animatie
  function closeModal() {
    modalScale.value = withTiming(0, {
      duration: 200,
      easing: Easing.in(Easing.ease),
    });
    modalOpacity.value = withTiming(0, {
      duration: 200,
      easing: Easing.in(Easing.ease),
    });
    // Wacht tot animatie klaar is voordat we state resetten
    setTimeout(() => setSelectedTire(null), 220);
  }

  // Geanimeerde stijl voor de modal-achtergrond
  const backdropStyle = useAnimatedStyle(() => ({
    opacity: modalOpacity.value,
  }));

  // Geanimeerde stijl voor de modal-content (schaal-effect)
  const contentStyle = useAnimatedStyle(() => ({
    transform: [{ scale: modalScale.value }],
    opacity: modalOpacity.value,
  }));

  // Haal de druk-waarde op voor een bepaalde band (altijd intern in PSI)
  function getPressurePsi(position: TirePosition): number {
    switch (position) {
      case 'FL': return tyres.pressureFL;
      case 'FR': return tyres.pressureFR;
      case 'RL': return tyres.pressureRL;
      case 'RR': return tyres.pressureRR;
    }
  }

  // Waarde omzetten naar de gekozen eenheid voor weergave
  function getDisplayPressure(position: TirePosition): number {
    const psi = getPressurePsi(position);
    if (pressureUnit === 'bar') {
      return Math.round(psiToBar(psi) * 100) / 100;
    }
    return psi;
  }

  // Vertaal positie naar het veld in de tyres config
  function getFieldName(position: TirePosition): string {
    switch (position) {
      case 'FL': return 'pressureFL';
      case 'FR': return 'pressureFR';
      case 'RL': return 'pressureRL';
      case 'RR': return 'pressureRR';
    }
  }

  // Render een enkele band op de top-down weergave
  function renderTire(position: TirePosition, top: number, left: number) {
    const displayPressure = getDisplayPressure(position);

    return (
      <Pressable
        key={position}
        style={[styles.tire, { top, left }]}
        onPress={() => openModal(position)}
      >
        <View style={styles.tireShape} />
        <Text style={styles.tireLabel}>{position}</Text>
        <Text style={styles.tirePressure}>{displayPressure}</Text>
      </Pressable>
    );
  }

  // Volledige band-labels
  const tireNames: Record<TirePosition, string> = {
    FL: 'Front Left',
    FR: 'Front Right',
    RL: 'Rear Left',
    RR: 'Rear Right',
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Tyre Pressures</Text>
      <Text style={styles.hint}>Tap a tyre to adjust</Text>

      {/* Top-down auto weergave */}
      <View style={styles.carView}>
        {/* Auto body */}
        <View style={styles.carBody}>
          <View style={styles.carFront} />
        </View>

        {/* De 4 banden */}
        {renderTire('FL', 10, 0)}
        {renderTire('FR', 10, 150)}
        {renderTire('RL', 110, 0)}
        {renderTire('RR', 110, 150)}
      </View>

      {/* Detail modal die opent bij het tikken op een band */}
      <Modal visible={selectedTire !== null} transparent animationType="none">
        <Animated.View style={[styles.backdrop, backdropStyle]}>
          <Pressable style={styles.backdropPress} onPress={closeModal} />

          <Animated.View style={[styles.modalContent, contentStyle]}>
            <Text style={styles.modalTitle}>
              {selectedTire ? tireNames[selectedTire] : ''}
            </Text>

            {/* Druk invoerveld - toont in de gekozen eenheid, slaat intern op in PSI */}
            <Text style={styles.modalLabel}>
              Pressure ({pressureUnit.toUpperCase()})
            </Text>
            <TextInput
              style={styles.modalInput}
              value={selectedTire ? String(getDisplayPressure(selectedTire)) : ''}
              onChangeText={(text) => {
                if (!selectedTire) return;
                const num = parseFloat(text);
                if (!isNaN(num)) {
                  // Altijd opslaan in PSI (intern formaat)
                  const psiValue = pressureUnit === 'bar' ? barToPsi(num) : num;
                  onUpdate(getFieldName(selectedTire), Math.round(psiValue * 10) / 10);
                }
              }}
              keyboardType="numeric"
              placeholderTextColor={colors.foregroundSubtle}
            />

            {/* Snel-aanpas knoppen (stap afhankelijk van eenheid) */}
            <View style={styles.adjustRow}>
              <Pressable
                style={styles.adjustButton}
                onPress={() => {
                  if (!selectedTire) return;
                  // Stap: 0.1 psi of 0.01 bar
                  const step = pressureUnit === 'bar' ? 0.01 : 0.1;
                  const currentPsi = getPressurePsi(selectedTire);
                  const newPsi = Math.round((currentPsi - (pressureUnit === 'bar' ? barToPsi(step) : step)) * 10) / 10;
                  onUpdate(getFieldName(selectedTire), newPsi);
                }}
              >
                <Text style={styles.adjustText}>- {pressureUnit === 'bar' ? '0.01' : '0.1'}</Text>
              </Pressable>
              <Pressable
                style={styles.adjustButton}
                onPress={() => {
                  if (!selectedTire) return;
                  const step = pressureUnit === 'bar' ? 0.01 : 0.1;
                  const currentPsi = getPressurePsi(selectedTire);
                  const newPsi = Math.round((currentPsi + (pressureUnit === 'bar' ? barToPsi(step) : step)) * 10) / 10;
                  onUpdate(getFieldName(selectedTire), newPsi);
                }}
              >
                <Text style={styles.adjustText}>+ {pressureUnit === 'bar' ? '0.01' : '0.1'}</Text>
              </Pressable>
            </View>

            {/* Sluiten knop */}
            <Pressable style={styles.closeButton} onPress={closeModal}>
              <Text style={styles.closeButtonText}>Done</Text>
            </Pressable>
          </Animated.View>
        </Animated.View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.base,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    marginBottom: spacing.md,
  },
  title: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes.base,
    color: colors.foreground,
  },
  hint: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.xs,
    color: colors.foregroundMuted,
    marginTop: 2,
    marginBottom: spacing.md,
  },
  carView: {
    height: 180,
    width: 210,
    alignSelf: 'center',
    position: 'relative',
  },
  carBody: {
    position: 'absolute',
    top: 20,
    left: 40,
    width: 130,
    height: 140,
    backgroundColor: colors.backgroundElevated,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    alignItems: 'center',
  },
  carFront: {
    width: 40,
    height: 12,
    backgroundColor: colors.accent,
    borderRadius: 6,
    marginTop: 8,
  },
  tire: {
    position: 'absolute',
    width: 56,
    alignItems: 'center',
  },
  tireShape: {
    width: 48,
    height: 20,
    backgroundColor: colors.foregroundMuted,
    borderRadius: 6,
  },
  tireLabel: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 10,
    color: colors.foregroundMuted,
    marginTop: 2,
  },
  tirePressure: {
    fontFamily: 'Inter-Bold',
    fontSize: typography.sizes.sm,
    color: colors.accent,
  },
  // Modal stijlen
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backdropPress: {
    ...StyleSheet.absoluteFillObject,
  },
  modalContent: {
    backgroundColor: colors.backgroundElevated,
    borderRadius: 20,
    padding: spacing.xl,
    width: MODAL_WIDTH,
    borderWidth: 1,
    borderColor: colors.borderDefault,
  },
  modalTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: typography.sizes.xl,
    color: colors.foreground,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  modalLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: typography.sizes.sm,
    color: colors.foregroundMuted,
    marginBottom: spacing.sm,
  },
  modalInput: {
    backgroundColor: colors.inputBackground,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 8,
    padding: spacing.md,
    fontSize: typography.sizes.xl,
    fontFamily: 'Inter-Bold',
    color: colors.foreground,
    textAlign: 'center',
  },
  adjustRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  adjustButton: {
    backgroundColor: colors.surface,
    borderRadius: 8,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.borderDefault,
  },
  adjustText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes.sm,
    color: colors.accent,
  },
  closeButton: {
    backgroundColor: colors.accent,
    borderRadius: 8,
    padding: spacing.md,
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  closeButtonText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes.base,
    color: colors.foreground,
  },
});
