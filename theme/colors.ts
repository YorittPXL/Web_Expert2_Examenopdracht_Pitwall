// Kleurenpalet gebaseerd op het design system (Linear/Modern dark met indigo accent)
// Zie INFO/03_Design_system.md voor de volledige specificatie

const colors = {
  // Achtergronden - van donkerst naar lichtst
  backgroundDeep: '#020203',     // Absolute diepste laag (footer, deepest layers)
  backgroundBase: '#050506',     // Primaire achtergrond van de app
  backgroundElevated: '#0a0a0c', // Verhoogde oppervlakken (kaarten, modals)

  // Oppervlakken (semi-transparant wit)
  surface: 'rgba(255,255,255,0.05)',       // Kaart-achtergronden, containers
  surfaceHover: 'rgba(255,255,255,0.08)',  // Hover-state van kaarten

  // Tekst
  foreground: '#EDEDEF',                    // Primaire tekst (niet puur wit!)
  foregroundMuted: '#8A8F98',               // Body tekst, beschrijvingen
  foregroundSubtle: 'rgba(255,255,255,0.60)', // Tertiaire tekst, placeholders

  // Accent kleur (indigo)
  accent: '#5E6AD2',                        // Knoppen, links, highlights
  accentBright: '#6872D9',                  // Hover state van accent
  accentGlow: 'rgba(94,106,210,0.3)',       // Glow-effecten, ambient lighting

  // Borders
  borderDefault: 'rgba(255,255,255,0.06)', // Subtiele borders
  borderHover: 'rgba(255,255,255,0.10)',   // Border bij hover
  borderAccent: 'rgba(94,106,210,0.30)',   // Accent-gekleurde borders

  // Formulier-specifiek
  inputBackground: '#0F0F12',              // Achtergrond van invoervelden
  inputBorder: 'rgba(255,255,255,0.10)',   // Border van invoervelden

  // Status kleuren
  success: '#4ADE80',
  warning: '#FBBF24',
  error: '#EF4444',

  // Puur wit en zwart (gebruik spaarzaam)
  white: '#FFFFFF',
  black: '#000000',
};

export default colors;
