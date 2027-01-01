import {createContext, useContext} from 'react';

const light = {
  dark: false,
  bg: '#FFFFFF',
  sheet: '#FFFFFF',
  surface: '#F3F5F5',
  tint: '#E1EEEE',
  raised: '#FFFFFF',
  ink: '#16191A',
  muted: '#666D6E',
  line: '#E4E7E7',
  accent: '#0B5B60',
  onAccent: '#FFFFFF',
  error: '#B3261E',
  snack: '#24292A',
  onSnack: '#FFFFFF',
  snackAction: '#9AD6D8',
  scrim: 'rgba(0,0,0,0.4)',
};

const dark = {
  dark: true,
  bg: '#111314',
  sheet: '#1A1D1E',
  surface: '#232728',
  tint: '#1F3839',
  raised: '#3B4142',
  ink: '#ECEEEE',
  muted: '#9CA4A5',
  line: '#2A2E2F',
  accent: '#83C9CB',
  onAccent: '#06282A',
  error: '#F2A59F',
  snack: '#ECEEEE',
  onSnack: '#16191A',
  snackAction: '#0B5B60',
  scrim: 'rgba(0,0,0,0.6)',
};

export const resolveTheme = (mode, system) =>
  (mode === 'system' ? system : mode) === 'dark' ? dark : light;

export const ThemeContext = createContext(light);
export const useTheme = () => useContext(ThemeContext);
