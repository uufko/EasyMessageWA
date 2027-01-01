import {createContext, useContext} from 'react';

export const REGULAR = 'Onest-Regular';
export const MEDIUM = 'Onest-Medium';
export const SEMIBOLD = 'Onest-SemiBold';
export const BOLD = 'Onest-Bold';

// Renkler docs/tasarim/TASARIM.md tablosundan gelir.
const light = {
  dark: false,
  bg: '#FFFFFF',
  ink: '#10201D',
  muted: '#5A6B67',
  accent: '#0E6257',
  onAccent: '#FFFFFF',
  bubble: '#DDF1EA',
  onBubble: '#3D5650',
  disc: '#EEF2F1',
  onDisc: '#3D4F4B',
  error: '#B3261E',
  onInk: '#7FD0BE',
  scrim: 'rgba(16,32,29,0.45)',
};

const dark = {
  dark: true,
  bg: '#0D1513',
  ink: '#EAF2EF',
  muted: '#93A5A0',
  accent: '#7FD0BE',
  onAccent: '#06251F',
  bubble: '#17362F',
  onBubble: '#C3D0CC',
  disc: '#1C2725',
  onDisc: '#C3D0CC',
  error: '#FF9A92',
  onInk: '#0E6257',
  scrim: 'rgba(0,0,0,0.65)',
};

export const resolveTheme = (mode, system) =>
  (mode === 'system' ? system : mode) === 'dark' ? dark : light;

export const ThemeContext = createContext(light);
export const useTheme = () => useContext(ThemeContext);
