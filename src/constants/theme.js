import { Platform } from 'react-native';

export const COLORS = {
  cream:    '#FFF8F0',
  forest:   '#2D5016',
  gold:     '#F5A623',
  sage:     '#8FAF6A',
  charcoal: '#2C2C2C',
  sagelt:   '#E8EFDC',
  goldlt:   '#FDEFD3',
  white:    '#FFFFFF',
  red:      '#DC2626',
  redlt:    '#FEF2F2',
  blue:     '#1D4ED8',
  bluelt:   '#DBEAFE',
  overlay:  'rgba(44,44,44,0.45)',
};

export const FONTS = {
  head: Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' }),
  body: Platform.select({ ios: 'System', android: 'Roboto', default: 'System' }),
};

// Shared text styles
export const TEXT = {
  h1: { fontSize: 28, fontWeight: '700', color: COLORS.charcoal, letterSpacing: -0.3 },
  h2: { fontSize: 22, fontWeight: '700', color: COLORS.charcoal },
  h3: { fontSize: 18, fontWeight: '700', color: COLORS.charcoal },
  body: { fontSize: 15, color: COLORS.charcoal },
  bodySmall: { fontSize: 13, color: COLORS.charcoal },
  caption: { fontSize: 12, color: COLORS.charcoal + '88' },
  label: { fontSize: 13, fontWeight: '700', color: COLORS.charcoal, marginBottom: 6 },
};

// Shared shadow styles
export const SHADOW = {
  soft: Platform.select({
    ios: {
      shadowColor: COLORS.forest,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 6,
    },
    android: { elevation: 3 },
  }),
  card: Platform.select({
    ios: {
      shadowColor: COLORS.forest,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.10,
      shadowRadius: 9,
    },
    android: { elevation: 5 },
  }),
};

export const RADIUS = {
  sm: 10,
  md: 16,
  lg: 20,
  xl: 24,
  full: 100,
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
};
