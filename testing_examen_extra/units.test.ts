// Unit tests voor de eenheden-conversie functies (PSI/Bar en °C/°F)

import {
  psiToBar,
  barToPsi,
  celsiusToFahrenheit,
  fahrenheitToCelsius,
  formatPressure,
  formatTemperature,
} from '../utils/units';

describe('Druk conversies (PSI <-> Bar)', () => {
  test('psiToBar converteert 27.5 PSI naar Bar', () => {
    expect(psiToBar(27.5)).toBeCloseTo(1.90, 1);
  });

  test('psiToBar converteert 0 PSI naar 0 Bar', () => {
    expect(psiToBar(0)).toBe(0);
  });

  test('barToPsi converteert 1.9 Bar naar PSI', () => {
    expect(barToPsi(1.9)).toBeCloseTo(27.6, 0);
  });

  test('barToPsi converteert 0 Bar naar 0 PSI', () => {
    expect(barToPsi(0)).toBe(0);
  });

  test('PSI -> Bar -> PSI geeft (bijna) dezelfde waarde', () => {
    const original = 27.5;
    const converted = barToPsi(psiToBar(original));
    expect(converted).toBeCloseTo(original, 0);
  });
});

describe('Temperatuur conversies (°C <-> °F)', () => {
  test('celsiusToFahrenheit converteert 0°C naar 32°F', () => {
    expect(celsiusToFahrenheit(0)).toBe(32);
  });

  test('celsiusToFahrenheit converteert 100°C naar 212°F', () => {
    expect(celsiusToFahrenheit(100)).toBe(212);
  });

  test('celsiusToFahrenheit converteert 25°C naar 77°F', () => {
    expect(celsiusToFahrenheit(25)).toBe(77);
  });

  test('fahrenheitToCelsius converteert 32°F naar 0°C', () => {
    expect(fahrenheitToCelsius(32)).toBe(0);
  });

  test('fahrenheitToCelsius converteert 212°F naar 100°C', () => {
    expect(fahrenheitToCelsius(212)).toBe(100);
  });

  test('°C -> °F -> °C geeft (bijna) dezelfde waarde', () => {
    const original = 25;
    const converted = fahrenheitToCelsius(celsiusToFahrenheit(original));
    expect(converted).toBeCloseTo(original, 0);
  });
});

describe('Formattering functies', () => {
  test('formatPressure in PSI', () => {
    expect(formatPressure(27.5, 'psi')).toBe('27.5 psi');
  });

  test('formatPressure in Bar', () => {
    expect(formatPressure(27.5, 'bar')).toContain('bar');
  });

  test('formatTemperature in Celsius', () => {
    expect(formatTemperature(25, 'celsius')).toBe('25°C');
  });

  test('formatTemperature in Fahrenheit', () => {
    expect(formatTemperature(25, 'fahrenheit')).toBe('77°F');
  });
});
