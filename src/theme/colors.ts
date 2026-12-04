// src/theme/colors.ts
// Orthodox Patristic Color Palette

export const colors = {
  // Liturgical Colors
  primary: '#70502e',                   // Deep ecclesiastical red
  secondary: '#493626',                 // Dark liturgical blue
  accent: '#b18c52',                    // Gold (divine light)
  
  // Backgrounds
  background: '#f5f1ed',                // Warm cream (parchment)
  backgroundDark: '#2d2d44',            // Night mode dark blue
  surface: '#ffffff',
  surfaceDark: '#3d3d54',
  
  // Text
  text: '#333333',
  textLight: '#666666',
  textOnDark: '#f5f1ed',
  textMuted: '#999999',
  
  // Calendar Feast Types
  majorFeast: '#8B0000',                // Red for 12 Great Feasts
  martyr: '#1a3d5c',                    // Dark blue for martyrs
  desertFather: '#4a7c9e',              // Light blue for ascetics
  theologian: '#7a5c4a',                // Brown for Fathers
  saint: '#2d5a2d',                     // Green for saints
  secondaryFeast: '#9a7c5c',                 // Tan for secondary commemorations
  
  // Interactive
  success: '#2d5a2d',
  warning: '#d4a52e',
  error: '#8B0000',
  
  // UI Elements
  border: '#d4c5b9',
  borderLight: '#e8dfd7',
  divider: '#d4c5b9',
  shadow: 'rgba(0, 0, 0, 0.1)',
  
  // Theistic concept colors
  theosis: '#D4AF37',                   // Gold - divine union
  incarnation: '#8B0000',               // Red - blood of Christ
  resurrection: '#2d5a2d',              // Green - new life
  trinity: '#4a7c9e',                   // Blue - transcendence
  
  // Greek Terms
  greekHighlight: '#D4AF37',            // Gold for highlighting Greek
  greekBackground: 'rgba(212, 175, 55, 0.1)',
};

export const darkMode = {
  ...colors,
  background: '#1a1a2e',
  surface: '#2d2d44',
  text: '#f5f1ed',
  textLight: '#b8b8c5',
  border: '#4a4a6a',
  borderLight: '#5a5a7a',
};

export type ColorScheme = typeof colors;
