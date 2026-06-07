// Registratie scherm
// Hier kan de gebruiker een nieuw account aanmaken
// De gegevens worden opgeslagen in SecureStore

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

export default function RegisterScreen() {
  const router = useRouter();
  const context = useContext(PitWallContext);

  // State variabelen voor het formulier
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Registratie functie
  async function handleSubmit() {
    // Validatie: check of alle velden correct zijn ingevuld
    if (username.trim() === '') {
      Alert.alert('Error', 'Please enter a username.');
      return;
    }

    if (username.trim().length < 3) {
      Alert.alert('Error', 'Username must be at least 3 characters.');
      return;
    }

    if (password === '') {
      Alert.alert('Error', 'Please enter a password.');
      return;
    }

    if (password.length < 4) {
      Alert.alert('Error', 'Password must be at least 4 characters.');
      return;
    }

    if (passwordConfirm === '') {
      Alert.alert('Error', 'Please confirm your password.');
      return;
    }

    if (password !== passwordConfirm) {
      Alert.alert('Error', 'Passwords do not match.');
      return;
    }

    setIsSubmitting(true);

    try {
      const success = await context?.handleRegister(username, password);

      if (success) {
        Alert.alert(
          'Account Created',
          'Your account has been created. You can now log in.',
          [{ text: 'OK', onPress: () => router.back() }]
        );
      } else {
        Alert.alert('Error', 'This username is already taken.');
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
      console.log('Registratie fout:', error);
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
          <View style={styles.form}>
            <Text style={styles.formTitle}>Create Account</Text>
            <Text style={styles.formSubtitle}>
              Sign up to start tracking your setups.
            </Text>

            {/* Gebruikersnaam veld */}
            <Text style={styles.label}>Username</Text>
            <TextInput
              style={styles.input}
              value={username}
              onChangeText={setUsername}
              placeholder="Choose a username"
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
              placeholder="Choose a password"
              placeholderTextColor={colors.foregroundSubtle}
              secureTextEntry
            />

            {/* Wachtwoord bevestiging */}
            <Text style={styles.label}>Confirm Password</Text>
            <TextInput
              style={styles.input}
              value={passwordConfirm}
              onChangeText={setPasswordConfirm}
              placeholder="Re-enter your password"
              placeholderTextColor={colors.foregroundSubtle}
              secureTextEntry
            />

            {/* Registratie knop */}
            <Pressable
              style={[styles.button, isSubmitting && styles.buttonDisabled]}
              onPress={handleSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <ActivityIndicator color={colors.foreground} />
              ) : (
                <Text style={styles.buttonText}>Create Account</Text>
              )}
            </Pressable>

            {/* Link terug naar login */}
            <Pressable
              style={styles.linkButton}
              onPress={() => router.back()}
            >
              <Text style={styles.linkText}>
                Already have an account? <Text style={styles.linkAccent}>Log in</Text>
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
  form: {
    width: '100%',
  },
  formTitle: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes['2xl'],
    color: colors.foreground,
  },
  formSubtitle: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.sm,
    color: colors.foregroundMuted,
    marginTop: spacing.sm,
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
