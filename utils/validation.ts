// Validatie helpers voor formulieren
// Wordt gebruikt bij login, registratie en setup-editor

// Check of een waarde binnen een bepaald bereik valt (voor setup parameters)
export function isInRange(value: number, min: number, max: number): boolean {
  return value >= min && value <= max;
}

// Valideer een setup waarde en geef een foutmelding terug als het fout is
export function validateSetupValue(
  value: number,
  min: number,
  max: number,
  fieldName: string
): string | null {
  if (isNaN(value)) {
    return `${fieldName} must be a number.`;
  }
  if (value < min) {
    return `${fieldName} cannot be lower than ${min}.`;
  }
  if (value > max) {
    return `${fieldName} cannot be higher than ${max}.`;
  }
  return null; // Geen fout
}

// Check of een tekstveld niet leeg is
export function isNotEmpty(value: string): boolean {
  return value.trim().length > 0;
}

// Check minimum lengte (voor wachtwoorden)
export function hasMinLength(value: string, minLength: number): boolean {
  return value.length >= minLength;
}
