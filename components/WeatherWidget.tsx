// WeatherWidget component - toont de huidige weeromstandigheden
// Wordt gebruikt op het Sessions scherm na het selecteren van een circuit

import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import colors from '../theme/colors';
import typography from '../theme/typography';
import spacing from '../theme/spacing';
import type { WeatherData } from '../services/weather';

type WeatherWidgetProps = {
  weather: WeatherData;
  circuitName: string;
  temperatureUnit: 'celsius' | 'fahrenheit';
};

export default function WeatherWidget({ weather, circuitName, temperatureUnit }: WeatherWidgetProps) {
  // Temperatuur formatteren op basis van de gekozen eenheid
  const temp = temperatureUnit === 'fahrenheit'
    ? Math.round((weather.temperature * 9 / 5 + 32) * 10) / 10
    : weather.temperature;
  const tempSymbol = temperatureUnit === 'fahrenheit' ? '°F' : '°C';

  // Kies het juiste weer-icoon op basis van de beschrijving
  function getWeatherIcon(): string {
    const desc = weather.description.toLowerCase();
    if (desc.includes('rain')) return 'rainy';
    if (desc.includes('cloud')) return 'cloudy';
    if (desc.includes('clear')) return 'sunny';
    if (desc.includes('snow')) return 'snow';
    if (desc.includes('thunder')) return 'thunderstorm';
    if (desc.includes('fog') || desc.includes('mist')) return 'cloudy';
    return 'partly-sunny';
  }

  return (
    <View style={styles.container}>
      {/* Header met circuit naam */}
      <View style={styles.header}>
        <Ionicons name="location" size={16} color={colors.accent} />
        <Text style={styles.circuitName}>{circuitName}</Text>
      </View>

      {/* Weer info rij */}
      <View style={styles.weatherRow}>
        {/* Groot weer-icoon en temperatuur */}
        <View style={styles.mainInfo}>
          <Ionicons
            name={getWeatherIcon() as any}
            size={40}
            color={colors.accent}
          />
          <Text style={styles.temperature}>{temp}{tempSymbol}</Text>
        </View>

        {/* Details kolom */}
        <View style={styles.details}>
          <View style={styles.detailRow}>
            <Ionicons name="water-outline" size={14} color={colors.foregroundMuted} />
            <Text style={styles.detailText}>Humidity: {weather.humidity}%</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="flag-outline" size={14} color={colors.foregroundMuted} />
            <Text style={styles.detailText}>Wind: {weather.windSpeed} m/s</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="ellipsis-horizontal" size={14} color={colors.foregroundMuted} />
            <Text style={styles.detailText}>{weather.description}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.base,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderAccent,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  circuitName: {
    fontFamily: 'Inter-SemiBold',
    fontSize: typography.sizes.sm,
    color: colors.accent,
    marginLeft: spacing.sm,
  },
  weatherRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mainInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: spacing.xl,
  },
  temperature: {
    fontFamily: 'Inter-Bold',
    fontSize: typography.sizes['3xl'],
    color: colors.foreground,
    marginLeft: spacing.md,
  },
  details: {
    flex: 1,
    gap: spacing.xs,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  detailText: {
    fontFamily: 'Inter',
    fontSize: typography.sizes.sm,
    color: colors.foregroundMuted,
  },
});
