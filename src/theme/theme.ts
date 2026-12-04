// src/theme/theme.ts

import { colors, darkMode } from './colors';
import { typography } from './typography';
import { spacing, borderRadius, elevation } from './spacing';

export const lightTheme = {
  colors,
  typography,
  spacing,
  borderRadius,
  elevation,
  mode: 'light' as const,
} as const;

export const darkTheme = {
  colors: darkMode,
  typography,
  spacing,
  borderRadius,
  elevation,
  mode: 'dark' as const,
} as const;

export type Theme = typeof lightTheme;
