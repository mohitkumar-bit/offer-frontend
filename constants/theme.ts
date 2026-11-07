/**
 * Offerdisk design system
 */

import { Platform, ViewStyle } from 'react-native';

export const AppTheme = {
  primary: '#6366F1',
  primaryDark: '#4F46E5',
  primaryDeep: '#312E81',
  primarySoft: '#EEF2FF',
  accent: '#F59E0B',
  accentLight: '#FEF3C7',
  coral: '#FB7185',
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceMuted: '#F1F5F9',
  border: '#E2E8F0',
  borderLight: '#F1F5F9',
  text: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  textInverse: '#FFFFFF',
  success: '#10B981',
  error: '#EF4444',
  headerBg: '#312E81',
  headerAccent: '#818CF8',
  shadow: '#6366F1',
  tabActive: '#6366F1',
  tabInactive: '#94A3B8',
  overlay: 'rgba(49, 46, 129, 0.08)',
  cardRadius: 20,
  pillRadius: 999,
};

/** Consistent type scale — use across all screens and components */
export const Typography = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 22,
  display: 28,
  displayLg: 32,
} as const;

export const cardShadow: ViewStyle = {
  shadowColor: '#0F172A',
  shadowOpacity: 0.08,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 6 },
  elevation: 4,
};

export const cardShadowSoft: ViewStyle = {
  shadowColor: AppTheme.primaryDeep,
  shadowOpacity: 0.06,
  shadowRadius: 10,
  shadowOffset: { width: 0, height: 3 },
  elevation: 2,
};

export const Colors = {
  light: {
    text: AppTheme.text,
    background: AppTheme.background,
    tint: AppTheme.primary,
    icon: AppTheme.textMuted,
    tabIconDefault: AppTheme.tabInactive,
    tabIconSelected: AppTheme.tabActive,
  },
  dark: {
    text: '#ECEDEE',
    background: '#151718',
    tint: AppTheme.primary,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: AppTheme.tabActive,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

export const categoryColors = [
  { bg: '#EEF2FF', icon: '#6366F1' },
  { bg: '#FEF3C7', icon: '#D97706' },
  { bg: '#FCE7F3', icon: '#DB2777' },
  { bg: '#D1FAE5', icon: '#059669' },
  { bg: '#E0E7FF', icon: '#4338CA' },
  { bg: '#FFEDD5', icon: '#EA580C' },
];

export const getCategoryIcon = (category: string): string => {
  switch (category.toLowerCase()) {
    case 'fashion': return 'checkroom';
    case 'electronics': return 'devices';
    case 'grocery': return 'local-grocery-store';
    case 'restaurants': return 'restaurant';
    case 'beauty': return 'spa';
    case 'home': return 'weekend';
    case 'automotive': return 'directions-car';
    case 'sports': return 'sports-soccer';
    case 'health': return 'local-hospital';
    case 'education': return 'school';
    default: return 'category';
  }
};
