import {createContext, useContext} from 'react';

export const DISPLAY = 'Bricolage-ExtraBold';

const light = {
  dark: false,
  bg: '#E9F0EF',
  card: '#FFFFFF',
  field: '#F3F7F6',
  ink: '#0C2B2E',
  muted: '#4C6466',
  line: '#CFDCDA',
  accent: '#C93A1B',
  onAccent: '#FFFFFF',
  tint: '#FCE3DB',
  onTint: '#8A230C',
  good: '#0B6E4F',
  warn: '#8A5200',
  snack: '#0C2B2E',
  onSnack: '#FFFFFF',
  snackAction: '#FFB19C',
  scrim: 'rgba(6,24,26,0.5)',
};

const dark = {
  dark: true,
  bg: '#071B1D',
  card: '#102A2D',
  field: '#0B2225',
  ink: '#E8F2F0',
  muted: '#9DB5B5',
  line: '#26464A',
  accent: '#FF8A6E',
  onAccent: '#3A0E03',
  tint: '#4A2218',
  onTint: '#FFCBBD',
  good: '#6FD6AE',
  warn: '#F2BE6B',
  snack: '#E8F2F0',
  onSnack: '#0C2B2E',
  snackAction: '#A32C10',
  scrim: 'rgba(0,0,0,0.6)',
};

export const resolveTheme = (mode, system) =>
  (mode === 'system' ? system : mode) === 'dark' ? dark : light;

export const ThemeContext = createContext(light);
export const useTheme = () => useContext(ThemeContext);
