// OfflineBanner component - toont een waarschuwing als er geen internet is
// Gebruikt SafeAreaView zodat de banner niet achter de statusbalk verdwijnt

import { useContext } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { PitWallContext } from '../providers/PitWallContext';
import colors from '../theme/colors';
import typography from '../theme/typography';
import spacing from '../theme/spacing';

export default function OfflineBanner() {
  const context = useContext(PitWallContext);
  const insets = useSafeAreaInsets();

  // Toon niets als we online zijn
  if (!context || context.isOnline) return null;

  return (
    <View style={[styles.banner, { paddingTop: insets.top + spacing.xs }]}>
      <Ionicons name="cloud-offline-outline" size={16} color={colors.backgroundBase} />
      <Text style={styles.text}>You are offline. Cached data is shown.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.warning,
    paddingBottom: spacing.sm,
    paddingHorizontal: spacing.base,
    gap: spacing.sm,
  },
  text: {
    fontFamily: 'Inter-Medium',
    fontSize: typography.sizes.xs,
    color: colors.backgroundBase,
  },
});
