// Instellingen scherm
// Hier kan de gebruiker meeteenheden wisselen en uitloggen
// Bereikbaar via de Drawer navigator (zijmenu)

import { useContext } from 'react';
import { StyleSheet, Text, View, Pressable, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { PitWallContext } from '../../providers/PitWallContext';
import colors from '../../theme/colors';
import typography from '../../theme/typography';
import spacing from '../../theme/spacing';

export default function SettingsScreen() {
  const router = useRouter();
  // Haal functies en data op uit de context
  const context = useContext(PitWallContext);

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <View style={styles.content}>
        {/* Sectie: Eenheden */}
        <Text style={styles.sectionTitle}>Units</Text>

        {/* Druk eenheid toggle */}
        <View style={styles.settingRow}>
          <View>
            <Text style={styles.settingLabel}>Tyre Pressure</Text>
            <Text style={styles.settingValue}>
              {context?.units.pressure === 'psi' ? 'PSI' : 'Bar'}
            </Text>
          </View>
          <Switch
            value={context?.units.pressure === 'bar'}
            onValueChange={context?.togglePressureUnit}
            trackColor={{ false: colors.surface, true: colors.accent }}
            thumbColor={colors.foreground}
          />
        </View>

        {/* Temperatuur eenheid toggle */}
        <View style={styles.settingRow}>
          <View>
            <Text style={styles.settingLabel}>Temperature</Text>
            <Text style={styles.settingValue}>
              {context?.units.temperature === 'celsius' ? '°C (Celsius)' : '°F (Fahrenheit)'}
            </Text>
          </View>
          <Switch
            value={context?.units.temperature === 'fahrenheit'}
            onValueChange={context?.toggleTemperatureUnit}
            trackColor={{ false: colors.surface, true: colors.accent }}
            thumbColor={colors.foreground}
          />
        </View>

        {/* Sectie: Account */}
        <Text style={[styles.sectionTitle, { marginTop: spacing['2xl'] }]}>Account</Text>

        <View style={styles.settingRow}>
          <Text style={styles.settingLabel}>Logged in as</Text>
          <Text style={styles.usernameText}>{context?.loggedUser}</Text>
        </View>

        {/* Uitlog knop */}
        <Pressable style={styles.logoutButton} onPress={async () => {
          await context?.handleLogout();
          router.replace('/(auth)/landing');
        }}>
          <Text style={styles.logoutButtonText}>Log Out</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundBase,
  },
  content: {
    flex: 1,
    padding: spacing.xl,
  },
  sectionTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: typography.sizes.xl,
    color: colors.foreground,
    marginBottom: spacing.base,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.base,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderDefault,
  },
  settingLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: typography.sizes.base,
    color: colors.foreground,
  },
  settingValue: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.sm,
    color: colors.foregroundMuted,
    marginTop: 2,
  },
  usernameText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes.base,
    color: colors.accent,
  },
  logoutButton: {
    backgroundColor: colors.error,
    borderRadius: 8,
    padding: spacing.base,
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  logoutButtonText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes.base,
    color: colors.white,
  },
});
