// Stack Navigator voor de Garage-flow
// Navigatie: Lijst auto's -> Auto detail -> Setup bewerken

import { Stack } from 'expo-router';
import colors from '../../../../theme/colors';

export default function GarageStackLayout() {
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
      }}
    >
      {/* Overzicht van alle auto's */}
      <Stack.Screen
        name="index"
        options={{ title: 'Garage', headerShown: false }}
      />

      {/* Detail pagina van een specifieke auto */}
      <Stack.Screen
        name="[carId]"
        options={{ title: 'Car Details' }}
      />

      {/* Setup bewerken */}
      <Stack.Screen
        name="setup/[setupId]"
        options={{ title: 'View / Edit Setup' }}
      />
    </Stack>
  );
}
