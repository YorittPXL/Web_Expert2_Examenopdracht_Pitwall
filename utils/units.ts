// Eenheden conversie helpers
// Wordt gebruikt in de setup-editor en het weer-widget
// PSI <-> Bar en Celsius <-> Fahrenheit

// PSI naar Bar (1 PSI = 0.0689476 Bar)
export function psiToBar(psi: number): number {
  return Math.round(psi * 0.0689476 * 100) / 100;
}

// Bar naar PSI (1 Bar = 14.5038 PSI)
export function barToPsi(bar: number): number {
  return Math.round(bar * 14.5038 * 10) / 10;
}

// Celsius naar Fahrenheit
export function celsiusToFahrenheit(celsius: number): number {
  return Math.round((celsius * 9 / 5 + 32) * 10) / 10;
}

// Fahrenheit naar Celsius
export function fahrenheitToCelsius(fahrenheit: number): number {
  return Math.round((fahrenheit - 32) * 5 / 9 * 10) / 10;
}

// Formateer druk waarde met de juiste eenheid
export function formatPressure(psi: number, unit: 'psi' | 'bar'): string {
  if (unit === 'bar') {
    return `${psiToBar(psi)} bar`;
  }
  return `${psi} psi`;
}

// Formateer temperatuur waarde met de juiste eenheid
export function formatTemperature(celsius: number, unit: 'celsius' | 'fahrenheit'): string {
  if (unit === 'fahrenheit') {
    return `${celsiusToFahrenheit(celsius)}°F`;
  }
  return `${celsius}°C`;
}
