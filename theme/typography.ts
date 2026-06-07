// Typografie instellingen gebaseerd op het design system
// Font: Inter (wordt ingeladen via expo-font)
// Zie INFO/03_Design_system.md - Typography System

const typography = {
  // Font families
  fontFamily: 'Inter',

  // Font groottes
  sizes: {
    xs: 12,      // Labels, metadata
    sm: 14,      // Standaard body tekst
    base: 16,    // Body tekst
    lg: 18,      // Lead paragrafen
    xl: 20,      // Kaart-titels (H3)
    '2xl': 24,   // Sub-sectie headers (H2)
    '3xl': 30,   // Sectie headers (H1)
    '4xl': 36,   // Display tekst
  },

  // Font gewichten
  weights: {
    normal: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
};

export default typography;
