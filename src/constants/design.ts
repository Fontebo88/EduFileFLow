import { Platform, StyleSheet } from 'react-native';

/** EduFileFlow — academic custody and governance design tokens. */
export const Palette = {
  surface: '#F5F7FA',
  surfaceLow: '#EFF2F6',
  surfaceContainer: '#E9EDF3',
  surfaceHigh: '#E2E7EE',
  surfaceHighest: '#D8DEE8',
  surfaceLowest: '#FFFFFF',

  primary: '#16305C',
  primaryDeep: '#0B2246',
  primaryContainer: '#244A7C',
  onPrimary: '#FFFFFF',
  primaryFixed: '#DCE7F6',
  onPrimaryFixed: '#0B2246',

  secondary: '#53657A',
  secondaryContainer: '#DCE9F7',
  secondaryContainerSoft: '#EDF3FA',
  secondaryFixed: '#D9E8F8',
  onSecondaryContainer: '#344660',

  tertiary: '#2D1E00',
  tertiaryContainer: '#483200',
  onTertiaryContainer: '#8A650F',
  tertiaryFixed: '#FFDEA6',
  tertiaryFixedDim: '#E7B247',
  onTertiaryFixed: '#271900',

  error: '#B3261E',
  errorContainer: '#FBE0DE',
  onErrorContainer: '#8C1D18',
  errorSurface: '#FDF4F3',

  emerald: '#1B7340',
  emeraldSurface: '#EAF5EE',
  amber: '#8A650F',
  amberSurface: '#FDF6E8',
  transit: '#1D4ED8',
  transitSurface: '#EDF3FE',

  onSurface: '#1B2028',
  onSurfaceVariant: '#5A6472',
  outline: '#7B8695',
  outlineVariant: '#CBD3DE',
  hairline: '#E2E8F0',
  divider: '#EDF1F5',
  surfaceTint: '#466492',
} as const;

/**
 * The platform UI font: SF Pro on Apple platforms, Roboto on Android.
 * On web we ask for the Apple system stack explicitly so the typography
 * matches the native Apple look.
 */
const uiFont = Platform.select({
  web: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, sans-serif',
  default: undefined,
});

export const Type = StyleSheet.create({
  headlineXL: {
    fontFamily: uiFont,
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 34,
    letterSpacing: -0.5,
    color: Palette.primaryDeep,
  },
  headlineLG: {
    fontFamily: uiFont,
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 28,
    letterSpacing: -0.4,
    color: Palette.primaryDeep,
  },
  headlineSM: {
    fontFamily: uiFont,
    fontSize: 17,
    fontWeight: '600',
    lineHeight: 23,
    letterSpacing: -0.2,
    color: Palette.primaryDeep,
  },
  headlineXS: {
    fontFamily: uiFont,
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 21,
    color: Palette.primaryDeep,
  },
  bodyLG: { fontFamily: uiFont, fontSize: 16, lineHeight: 24, color: Palette.onSurface },
  bodyMD: { fontFamily: uiFont, fontSize: 14, lineHeight: 21, color: Palette.onSurface },
  bodySM: { fontFamily: uiFont, fontSize: 13, lineHeight: 19, color: Palette.onSurface },
  bodyXS: { fontFamily: uiFont, fontSize: 12, lineHeight: 17, color: Palette.onSurfaceVariant },
  labelLG: { fontFamily: uiFont, fontSize: 14, fontWeight: '600', lineHeight: 20, color: Palette.onSurface },
  labelMD: { fontFamily: uiFont, fontSize: 12, fontWeight: '600', lineHeight: 17, color: Palette.onSurface },
  labelSM: { fontFamily: uiFont, fontSize: 11, fontWeight: '600', lineHeight: 16, color: Palette.onSurfaceVariant },
  code: {
    fontFamily: uiFont,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
    letterSpacing: 0.3,
    fontVariant: ['tabular-nums'],
    color: Palette.primary,
  },
  codeSmall: {
    fontFamily: uiFont,
    fontSize: 11,
    fontWeight: '600',
    lineHeight: 16,
    letterSpacing: 0.2,
    fontVariant: ['tabular-nums'],
    color: Palette.primary,
  },
});

/** A 4px baseline grid with roomier, calmer vertical rhythm. */
export const Space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  section: 32,
} as const;

export const Layout = {
  gutter: 20,
  radiusSm: 8,
  radiusCard: 14,
  headerHeight: 72,
  tabBarHeight: 72,
} as const;

export const cardShadow = {
  shadowColor: '#16305C',
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.04,
  shadowRadius: 6,
  elevation: 1,
} as const;
