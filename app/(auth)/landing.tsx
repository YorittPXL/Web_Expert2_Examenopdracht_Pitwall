// Landing pagina - eerste scherm voor niet-ingelogde gebruikers
// Toont de app-naam, tagline, feature highlights en knoppen naar login/register

import { StyleSheet, Text, View, ScrollView, Pressable, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import colors from '../../theme/colors';
import typography from '../../theme/typography';
import spacing from '../../theme/spacing';

// Feature highlights die op de landing page worden getoond
const FEATURES = [
  {
    icon: 'construct-outline' as const,
    title: 'Setup Management',
    description: 'Track every change to your car setup across sessions.',
  },
  {
    icon: 'partly-sunny-outline' as const,
    title: 'Live Weather',
    description: 'Real-time conditions captured at session start.',
  },
  {
    icon: 'camera-outline' as const,
    title: 'Photo Logs',
    description: 'Attach photos to your setups for visual reference.',
  },
  {
    icon: 'time-outline' as const,
    title: 'Session History',
    description: 'Review all past sessions and compare setups.',
  },
];

export default function LandingScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >

        {/* Hero sectie */}
        <View style={styles.hero}>
          {/* Logo icoon - het echte app-icon van PitWall */}
          <View style={styles.logoBox}>
            <Image
              source={require('../../assets/icon.png')}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>

          {/* App naam */}
          <Text style={styles.appName}>PitWall</Text>

          {/* Tagline */}
          <Text style={styles.tagline}>
            Your GT3 & GT4{'\n'}Setup Command Centre
          </Text>

          {/* Subtekst */}
          <Text style={styles.subtext}>
            Manage car setups, track sessions, and analyse performance.
            All from the pit!
          </Text>
        </View>

        {/* Feature kaarten */}
        <View style={styles.featuresGrid}>
          {FEATURES.map((feature) => (
            <View key={feature.title} style={styles.featureCard}>
              <View style={styles.featureIconBox}>
                <Ionicons name={feature.icon} size={22} color={colors.accent} />
              </View>
              <Text style={styles.featureTitle}>{feature.title}</Text>
              <Text style={styles.featureDescription}>{feature.description}</Text>
            </View>
          ))}
        </View>

        {/* Divider lijn */}
        <View style={styles.divider} />

        {/* CTA knoppen */}
        <View style={styles.ctaSection}>
          <Pressable
            style={styles.primaryButton}
            onPress={() => router.push('/(auth)/register')}
          >
            <Text style={styles.primaryButtonText}>Get Started</Text>
            <Ionicons name="arrow-forward" size={16} color={colors.backgroundBase} />
          </Pressable>

          <Pressable
            style={styles.secondaryButton}
            onPress={() => router.push('/(auth)/login')}
          >
            <Text style={styles.secondaryButtonText}>Log In</Text>
          </Pressable>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundBase,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing['3xl'],
  },

  // Hero
  hero: {
    alignItems: 'center',
    paddingTop: spacing['4xl'],
    paddingBottom: spacing['3xl'],
  },
  logoBox: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: colors.backgroundElevated,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.borderAccent,
    marginBottom: spacing.xl,
    // Zachte glow via shadow
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  logoImage: {
    width: 56,
    height: 56,
  },
  appName: {
    fontFamily: 'Inter-Bold',
    fontSize: 48,
    color: colors.foreground,
    letterSpacing: -1,
    marginBottom: spacing.md,
  },
  tagline: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes['2xl'],
    color: colors.foreground,
    textAlign: 'center',
    lineHeight: 34,
    marginBottom: spacing.base,
  },
  subtext: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.base,
    color: colors.foregroundMuted,
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 300,
  },

  // Features grid (2 kolommen)
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing['2xl'],
  },
  featureCard: {
    width: '47%',
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.base,
    borderWidth: 1,
    borderColor: colors.borderDefault,
  },
  featureIconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: colors.accentGlow,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  featureTitle: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes.sm,
    color: colors.foreground,
    marginBottom: spacing.xs,
  },
  featureDescription: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.xs,
    color: colors.foregroundMuted,
    lineHeight: 18,
  },

  // Divider
  divider: {
    height: 1,
    backgroundColor: colors.borderDefault,
    marginBottom: spacing['2xl'],
  },

  // CTA knoppen
  ctaSection: {
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
    borderRadius: 12,
    paddingVertical: spacing.base,
    gap: spacing.sm,
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
  primaryButtonText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes.base,
    color: colors.backgroundBase,
  },
  secondaryButton: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingVertical: spacing.base,
    borderWidth: 1,
    borderColor: colors.borderHover,
  },
  secondaryButtonText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes.base,
    color: colors.foreground,
  },
});
