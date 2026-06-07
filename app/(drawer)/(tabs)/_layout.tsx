// Bottom Tabs Navigator layout
// Dit zijn de 3 hoofdschermen van de app: Sessions, Garage en History.

import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import colors from '../../../theme/colors';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        // Verberg de header van de tabs (de drawer header is al zichtbaar)
        headerShown: false,
        // Tabbar styling: donker thema passend bij het design system
        tabBarStyle: {
          backgroundColor: colors.backgroundElevated,
          borderTopColor: colors.borderDefault,
          borderTopWidth: 1,
        },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.foregroundMuted,
        tabBarLabelStyle: {
          fontFamily: 'Inter-Medium',
          fontSize: 12,
        },
      }}
    >
      {/* Tab 1: Sessions - live track en weerdata */}
      <Tabs.Screen
        name="sessions"
        options={{
          title: 'Sessions',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="flag-outline" size={size} color={color} />
          ),
        }}
      />

      {/* Tab 2: Garage - auto's en setups beheren */}
      <Tabs.Screen
        name="garage"
        options={{
          title: 'Garage',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="car-sport-outline" size={size} color={color} />
          ),
        }}
      />

      {/* Tab 3: History - logboek van eerdere sessies */}
      <Tabs.Screen
        name="history"
        options={{
          title: 'History',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="time-outline" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
