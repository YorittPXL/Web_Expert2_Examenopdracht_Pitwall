// LoadingSpinner component - toont een laad-indicator
// Wordt overal in de app gebruikt tijdens het ophalen van data

import { StyleSheet, View, ActivityIndicator, Text } from 'react-native';
import colors from '../theme/colors';
import typography from '../theme/typography';

type LoadingSpinnerProps = {
  message?: string; // Optioneel bericht onder de spinner
};

export default function LoadingSpinner({ message }: LoadingSpinnerProps) {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.accent} />
      {message && <Text style={styles.message}>{message}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.backgroundBase,
    padding: 20,
  },
  message: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.sm,
    color: colors.foregroundMuted,
    marginTop: 12,
  },
});
