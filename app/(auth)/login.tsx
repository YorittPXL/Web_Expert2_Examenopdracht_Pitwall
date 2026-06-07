// Login scherm
// Hier kan de gebruiker inloggen met gebruikersnaam en wachtwoord
// Credentials worden vergeleken met de data in SecureStore

import { useState, useContext } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Pressable,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { PitWallContext } from '../../providers/PitWallContext';
import colors from '../../theme/colors';
import typography from '../../theme/typography';
import spacing from '../../theme/spacing';

export default function LoginScreen() {
  const router = useRouter();

  // Haal de login functie op uit de context
  const context = useContext(PitWallContext);

  // State variabelen voor het formulier
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Login functie - wordt aangeroepen wanneer de gebruiker op de knop drukt
  async function handleSubmit() {
    // Validatie: check of velden ingevuld zijn
    if (username.trim() === '') {
      Alert.alert('Error', 'Please enter your username.');
      return;
    }
    if (password === '') {
      Alert.alert('Error', 'Please enter your password.');
      return;
    }

    setIsSubmitting(true);

    try {
      const success = await context?.handleLogin(username, password);

      if (success) {
        // Navigeer naar de hoofdapp na succesvol inloggen
        router.replace('/(drawer)/(tabs)/sessions');
      } else {
        Alert.alert('Login Failed', 'Invalid username or password.');
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
      console.log('Login fout:', error);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* App titel */}
          <View style={styles.header}>
            <Text style={styles.appTitle}>PitWall</Text>
            <Text style={styles.appSubtitle}>GT3 / GT4 Setup Tracker</Text>
          </View>

          {/* Formulier */}
          <View style={styles.form}>
            <Text style={styles.formTitle}>Log In</Text>

            {/* Gebruikersnaam veld */}
            <Text style={styles.label}>Username</Text>
            <TextInput
              style={styles.input}
              value={username}
              onChangeText={setUsername}
              placeholder="Enter your username"
              placeholderTextColor={colors.foregroundSubtle}
              autoCapitalize="none"
              autoCorrect={false}
            />

            {/* Wachtwoord veld */}
            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="Enter your password"
              placeholderTextColor={colors.foregroundSubtle}
              secureTextEntry
            />

            {/* Login knop */}
            <Pressable
              testID="login-button"
              style={[styles.button, isSubmitting && styles.buttonDisabled]}
              onPress={handleSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <ActivityIndicator color={colors.foreground} />
              ) : (
                <Text style={styles.buttonText}>Log In</Text>
              )}
            </Pressable>

            {/* Link naar registratie */}
            <Pressable
              style={styles.linkButton}
              onPress={() => router.push('/(auth)/register')}
            >
              <Text style={styles.linkText}>
                Don't have an account? <Text style={styles.linkAccent}>Create one</Text>
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundBase,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing['3xl'],
  },
  appTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: typography.sizes['4xl'],
    color: colors.foreground,
  },
  appSubtitle: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.base,
    color: colors.foregroundMuted,
    marginTop: spacing.xs,
  },
  form: {
    width: '100%',
  },
  formTitle: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes['2xl'],
    color: colors.foreground,
    marginBottom: spacing.xl,
  },
  label: {
    fontFamily: 'Inter-Medium',
    fontSize: typography.sizes.sm,
    color: colors.foregroundMuted,
    marginBottom: spacing.sm,
    marginTop: spacing.base,
  },
  input: {
    backgroundColor: colors.inputBackground,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 8,
    padding: spacing.md,
    fontSize: typography.sizes.base,
    fontFamily: 'Inter',
    color: colors.foreground,
  },
  button: {
    backgroundColor: colors.accent,
    borderRadius: 8,
    padding: spacing.base,
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes.base,
    color: colors.foreground,
  },
  linkButton: {
    alignItems: 'center',
    marginTop: spacing.lg,
    padding: spacing.sm,
  },
  linkText: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.sm,
    color: colors.foregroundMuted,
  },
  linkAccent: {
    color: colors.accent,
    fontFamily: 'Inter-SemiBold',
  },
});
