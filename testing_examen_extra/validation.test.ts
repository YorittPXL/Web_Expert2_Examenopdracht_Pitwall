// Unit tests voor de validatie functies

import {
  isInRange,
  validateSetupValue,
  isNotEmpty,
  hasMinLength,
} from '../utils/validation';

describe('isInRange', () => {
  test('waarde binnen bereik geeft true', () => {
    expect(isInRange(57, 46, 70)).toBe(true);
  });

  test('waarde op minimum geeft true', () => {
    expect(isInRange(46, 46, 70)).toBe(true);
  });

  test('waarde op maximum geeft true', () => {
    expect(isInRange(70, 46, 70)).toBe(true);
  });

  test('waarde onder minimum geeft false', () => {
    expect(isInRange(45, 46, 70)).toBe(false);
  });

  test('waarde boven maximum geeft false', () => {
    expect(isInRange(71, 46, 70)).toBe(false);
  });
});

describe('validateSetupValue', () => {
  test('geldige waarde geeft null (geen fout)', () => {
    expect(validateSetupValue(57, 46, 70, 'Brake Bias')).toBeNull();
  });

  test('NaN geeft foutmelding', () => {
    expect(validateSetupValue(NaN, 46, 70, 'Brake Bias')).toBe('Brake Bias must be a number.');
  });

  test('te lage waarde geeft foutmelding met minimum', () => {
    const result = validateSetupValue(40, 46, 70, 'Brake Bias');
    expect(result).toBe('Brake Bias cannot be lower than 46.');
  });

  test('te hoge waarde geeft foutmelding met maximum', () => {
    const result = validateSetupValue(75, 46, 70, 'Brake Bias');
    expect(result).toBe('Brake Bias cannot be higher than 70.');
  });
});

describe('isNotEmpty', () => {
  test('tekst met inhoud geeft true', () => {
    expect(isNotEmpty('yorit')).toBe(true);
  });

  test('lege string geeft false', () => {
    expect(isNotEmpty('')).toBe(false);
  });

  test('string met alleen spaties geeft false', () => {
    expect(isNotEmpty('   ')).toBe(false);
  });
});

describe('hasMinLength', () => {
  test('string langer dan minimum geeft true', () => {
    expect(hasMinLength('password', 4)).toBe(true);
  });

  test('string exact op minimum geeft true', () => {
    expect(hasMinLength('pass', 4)).toBe(true);
  });

  test('string korter dan minimum geeft false', () => {
    expect(hasMinLength('abc', 4)).toBe(false);
  });

  test('lege string geeft false', () => {
    expect(hasMinLength('', 1)).toBe(false);
  });
});
