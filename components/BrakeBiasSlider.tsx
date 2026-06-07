// BrakeBiasSlider component - interactieve slider voor rembalans
// Het auto-icoontje verschuift vloeiend om de gewichtsverdeling te tonen
// Gebruikt Reanimated interpolatie in plaats van pan gesture (compatibel met Drawer)

import { StyleSheet, Text, View, Pressable, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import colors from '../theme/colors';
import typography from '../theme/typography';
import spacing from '../theme/spacing';

type BrakeBiasSliderProps = {
  value: number;          // Huidige waarde (bv. 57.0)
  min: number;            // Minimum (46.0)
  max: number;            // Maximum (70.0)
  step: number;           // Stap (0.2)
  onValueChange: (value: number) => void;
};

// Breedte van de slider track - schaalt mee met het scherm
// De track zit in een card (padding spacing.base) die zelf in het setup-scherm
// staat (ook padding spacing.base): samen 4x16 = 64px horizontale ruimte.
// We plafonneren op 260 zodat de track op brede toestellen niet te lang wordt.
const SCREEN_WIDTH = Dimensions.get('window').width;
const TRACK_WIDTH = Math.min(260, SCREEN_WIDTH - spacing.base * 4);

export default function BrakeBiasSlider({
  value,
  min,
  max,
  step,
  onValueChange,
}: BrakeBiasSliderProps) {
  // Bereken de positie als percentage (0-1)
  const percentage = (value - min) / (max - min);

  // Shared value voor de geanimeerde positie van het auto-icoontje
  const carPosition = useSharedValue(percentage * TRACK_WIDTH);

  // Update de animatie wanneer de waarde verandert
  function updateValue(newValue: number) {
    // Afronden op de dichtstbijzijnde step
    const clamped = Math.max(min, Math.min(max, newValue));
    const stepped = Math.round(clamped / step) * step;
    const rounded = Math.round(stepped * 10) / 10;

    // Animeer het auto-icoontje naar de nieuwe positie
    const newPercentage = (rounded - min) / (max - min);
    carPosition.value = withSpring(newPercentage * TRACK_WIDTH, {
      damping: 15,
      stiffness: 150,
    });

    onValueChange(rounded);
  }

  // Geanimeerde stijl voor het auto-icoontje
  const carStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: carPosition.value - 16 }],
  }));

  // Geanimeerde stijl voor de ingevulde track
  const filledStyle = useAnimatedStyle(() => ({
    width: carPosition.value,
  }));

  return (
    <View style={styles.container}>
      {/* Label bovenaan */}
      <View style={styles.labelRow}>
        <Text style={styles.label}>Brake Bias</Text>
        <Text style={styles.value}>{value}% front</Text>
      </View>

      {/* Auto icoontje dat geanimeerd meebeweegt */}
      <View style={styles.carContainer}>
        <Animated.View style={[styles.carIcon, carStyle]}>
          <Ionicons name="car-sport" size={32} color={colors.accent} />
        </Animated.View>
      </View>

      {/* Visuele track */}
      <View style={styles.track}>
        <Animated.View style={[styles.trackFilled, filledStyle]} />
      </View>

      {/* Aanpas knoppen */}
      <View style={styles.buttonRow}>
        {/* Grote stap achteruit */}
        <Pressable style={styles.stepButton} onPress={() => updateValue(value - 1.0)}>
          <Text style={styles.stepText}>−1.0</Text>
        </Pressable>

        {/* Kleine stap achteruit */}
        <Pressable style={styles.stepButton} onPress={() => updateValue(value - step)}>
          <Text style={styles.stepText}>−{step}</Text>
        </Pressable>

        {/* Kleine stap vooruit */}
        <Pressable style={styles.stepButton} onPress={() => updateValue(value + step)}>
          <Text style={styles.stepText}>+{step}</Text>
        </Pressable>

        {/* Grote stap vooruit */}
        <Pressable style={styles.stepButton} onPress={() => updateValue(value + 1.0)}>
          <Text style={styles.stepText}>+1.0</Text>
        </Pressable>
      </View>

      {/* Min/max labels */}
      <View style={styles.rangeRow}>
        <Text style={styles.rangeText}>{min}%</Text>
        <Text style={styles.rangeLabel}>← Rear | Front →</Text>
        <Text style={styles.rangeText}>{max}%</Text>
      </View>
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
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  label: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes.base,
    color: colors.foreground,
  },
  value: {
    fontFamily: 'Inter-Bold',
    fontSize: typography.sizes.lg,
    color: colors.accent,
  },
  carContainer: {
    height: 40,
    width: TRACK_WIDTH,
    alignSelf: 'center',
    marginBottom: spacing.xs,
  },
  carIcon: {
    position: 'absolute',
    top: 0,
  },
  track: {
    height: 6,
    width: TRACK_WIDTH,
    backgroundColor: colors.backgroundElevated,
    borderRadius: 3,
    overflow: 'hidden',
    alignSelf: 'center',
  },
  trackFilled: {
    height: '100%',
    backgroundColor: colors.accent,
    borderRadius: 3,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  stepButton: {
    backgroundColor: colors.backgroundElevated,
    borderRadius: 8,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderDefault,
  },
  stepText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes.sm,
    color: colors.accent,
  },
  rangeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  rangeText: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.xs,
    color: colors.foregroundMuted,
  },
  rangeLabel: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.xs,
    color: colors.foregroundSubtle,
  },
});
