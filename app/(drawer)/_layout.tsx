// Drawer Navigator layout
// Dit is het zijmenu dat je opent door vanaf de linkerkant te swipen.
// Bevat: de hoofdtabs, profiel-pagina en instellingen-pagina.

import { View } from 'react-native';
import { Drawer } from 'expo-router/drawer';
import { Ionicons } from '@expo/vector-icons';
import OfflineBanner from '../../components/OfflineBanner';
import colors from '../../theme/colors';

export default function DrawerLayout() {
  return (
    <View style={{ flex: 1 }}>
    {/* Offline banner bovenaan het hele scherm */}
    <OfflineBanner />
    <Drawer
      screenOptions={{
        // Header styling: donkere achtergrond met lichte tekst
        headerStyle: {
          backgroundColor: colors.backgroundElevated,
        },
        headerTintColor: colors.foreground,
        headerTitleStyle: {
          fontFamily: 'Inter-SemiBold',
        },
        // Drawer styling: donker thema
        drawerStyle: {
          backgroundColor: colors.backgroundBase,
        },
        drawerActiveTintColor: colors.accent,
        drawerInactiveTintColor: colors.foregroundMuted,
        drawerLabelStyle: {
          fontFamily: 'Inter-Medium',
        },
      }}
    >
      {/* De tabs zijn het hoofdscherm in de drawer */}
      <Drawer.Screen
        name="(tabs)"
        options={{
          drawerLabel: 'Home',
          title: 'PitWall',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="speedometer-outline" size={size} color={color} />
          ),
        }}
      />

      {/* Profiel pagina */}
      <Drawer.Screen
        name="profile"
        options={{
          drawerLabel: 'Profile',
          title: 'Driver Profile',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="person-outline" size={size} color={color} />
          ),
        }}
      />

      {/* Opgeslagen setups */}
      <Drawer.Screen
        name="saved"
        options={{
          drawerLabel: 'Saved Setups',
          title: 'Saved Setups',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="bookmark-outline" size={size} color={color} />
          ),
        }}
      />

      {/* Instellingen pagina */}
      <Drawer.Screen
        name="settings"
        options={{
          drawerLabel: 'Settings',
          title: 'Settings',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="settings-outline" size={size} color={color} />
          ),
        }}
      />
    </Drawer>
    </View>
  );
}
