// SetupCard component - herbruikbare kaart voor het tonen van een setup
// Wordt gebruikt in het Garage overzicht en auto-detail scherm

import { useContext } from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PitWallContext } from '../providers/PitWallContext';
import { psiToBar } from '../utils/units';
import colors from '../theme/colors';
import typography from '../theme/typography';
import spacing from '../theme/spacing';
import type { Setup } from '../types';

type SetupCardProps = {
  setup: Setup;
  circuitName?: string;
  onPress: () => void;
  onDelete?: () => void; // Optioneel: toon delete-knop in de kaart
};

export default function SetupCard({ setup, circuitName, onPress, onDelete }: SetupCardProps) {
  // Eenheden-voorkeur ophalen uit de context
  const context = useContext(PitWallContext);
  const pressureUnit = context?.units.pressure ?? 'psi';

  // Bandendruk omrekenen naar de gekozen eenheid
  const flPressure = pressureUnit === 'bar'
    ? (Math.round(psiToBar(setup.tyres.pressureFL) * 100) / 100)
    : setup.tyres.pressureFL;

  // Datum formatteren naar een leesbare string
  const formattedDate = new Date(setup.createdAt).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <Pressable style={styles.card} onPress={onPress}>

      {/* Header: naam + datum + optionele delete */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.name} numberOfLines={1}>{setup.name}</Text>
          <Text style={styles.date}>{formattedDate}</Text>
        </View>
        {onDelete && (
          // Stopzetten van de press-doorgave zodat de kaart niet ook opent
          <Pressable
            style={styles.deleteBtn}
            onPress={(e) => { e.stopPropagation(); onDelete(); }}
            hitSlop={8}
          >
            <Ionicons name="trash-outline" size={15} color={colors.error} />
          </Pressable>
        )}
      </View>

      {/* Circuit naam (als meegegeven) */}
      {circuitName && (
        <View style={styles.circuitRow}>
          <Ionicons name="location-outline" size={12} color={colors.foregroundMuted} />
          <Text style={styles.circuit}>{circuitName}</Text>
        </View>
      )}

      {/* Stat-rij: de vier belangrijkste setup-waarden */}
      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Text style={styles.statLabel}>WING</Text>
          <Text style={styles.statValue}>{setup.aero.rearWing}</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={styles.statLabel}>TC</Text>
          <Text style={styles.statValue}>{setup.electronics.tc1}</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={styles.statLabel}>BIAS</Text>
          <Text style={styles.statValue}>{setup.mechanical.brakeBias}%</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={styles.statLabel}>{pressureUnit === 'bar' ? 'BAR FL' : 'PSI FL'}</Text>
          <Text style={styles.statValue}>{flPressure}</Text>
        </View>
      </View>

      {/* Notities + chevron */}
      <View style={styles.footer}>
        {setup.notes ? (
          <Text style={styles.notes} numberOfLines={1}>{setup.notes}</Text>
        ) : (
          <Text style={styles.noNotes}>No notes</Text>
        )}
        <Ionicons name="chevron-forward" size={16} color={colors.foregroundMuted} />
      </View>

    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.borderDefault,
    marginBottom: spacing.md,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.base,
    paddingTop: spacing.base,
    paddingBottom: spacing.sm,
  },
  headerLeft: {
    flex: 1,
    marginRight: spacing.sm,
  },
  name: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes.base,
    color: colors.foreground,
  },
  date: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.xs,
    color: colors.foregroundMuted,
    marginTop: 2,
  },
  deleteBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: 'rgba(239,68,68,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  circuitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.base,
    marginBottom: spacing.sm,
  },
  circuit: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.xs,
    color: colors.foregroundMuted,
  },
  // Stat-blok: lichte achtergrond als band
  statsRow: {
    flexDirection: 'row',
    backgroundColor: colors.backgroundElevated,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.borderDefault,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  statDivider: {
    width: 1,
    backgroundColor: colors.borderDefault,
    marginVertical: spacing.xs,
  },
  statLabel: {
    fontFamily: 'Inter',
    fontSize: 9,
    color: colors.foregroundMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statValue: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes.sm,
    color: colors.accent,
    marginTop: 2,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
  },
  notes: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.xs,
    color: colors.foregroundSubtle,
    fontStyle: 'italic',
    flex: 1,
    marginRight: spacing.sm,
  },
  noNotes: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.xs,
    color: colors.foregroundSubtle,
    flex: 1,
  },
});
