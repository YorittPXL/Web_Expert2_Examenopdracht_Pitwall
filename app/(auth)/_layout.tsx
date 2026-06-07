// Auth Stack Navigator layout
// Bevat de login- en registratieschermen
// De header wordt verborgen omdat we een eigen UI hebben

import { Stack } from 'expo-router';
import colors from '../../theme/colors';

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.backgroundElevated,
        },
        headerTintColor: colors.foreground,
        headerTitleStyle: {
          fontFamily: 'Inter-SemiBold',
        },
        // Verberg de header op het login scherm (heeft eigen titel)
        headerShown: false,
      }}
    >
      <Stack.Screen name="landing" />
      <Stack.Screen name="login" />
      <Stack.Screen
        name="register"
        options={{
          headerShown: true,
          title: 'Create Account',
        }}
      />
    </Stack>
  );
}
