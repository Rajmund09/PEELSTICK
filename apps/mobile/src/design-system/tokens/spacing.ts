/**
 * Peel Design System - Spacing, Radii, Elevation & Motion Tokens
 */
import { Platform, ViewStyle } from 'react-native';

export const spacing = {
  xxs: 4,
  xs: 8,
  s: 12,
  m: 16,
  l: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
  screenPhone: 16,
  screenTablet: 24,
  screenDesktop: 32,
} as const;

export const radii = {
  none: 0,
  xs: 6,
  s: 8,
  m: 12,
  l: 16,
  xl: 22,
  xxl: 28,
  chip: 999,
  full: 9999,
} as const;

export const motion = {
  peel: {
    duration: 280,
    easing: [0.2, 0.9, 0.3, 1.0] as const,
  },
  press: {
    duration: 120,
  },
  fade: {
    duration: 180,
  },
} as const;

export const shadows = {
  sm: Platform.select<ViewStyle>({
    web: {
      boxShadow: '0 1px 2px rgba(14, 23, 30, 0.06), 0 1px 1px rgba(14, 23, 30, 0.03)',
    } as any,
    default: {
      shadowColor: '#0E171E',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.06,
      shadowRadius: 3,
      elevation: 2,
    },
  }),
  md: Platform.select<ViewStyle>({
    web: {
      boxShadow: '0 8px 24px rgba(14, 23, 30, 0.08), 0 2px 6px rgba(14, 23, 30, 0.04)',
    } as any,
    default: {
      shadowColor: '#0E171E',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.1,
      shadowRadius: 14,
      elevation: 5,
    },
  }),
  lg: Platform.select<ViewStyle>({
    web: {
      boxShadow: '0 18px 44px rgba(14, 23, 30, 0.14), 0 4px 12px rgba(14, 23, 30, 0.06)',
    } as any,
    default: {
      shadowColor: '#0E171E',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.16,
      shadowRadius: 24,
      elevation: 10,
    },
  }),
  magentaGlow: Platform.select<ViewStyle>({
    web: {
      boxShadow: '0 8px 22px rgba(236, 0, 140, 0.34), 0 2px 6px rgba(236, 0, 140, 0.22)',
    } as any,
    default: {
      shadowColor: '#EC008C',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.36,
      shadowRadius: 12,
      elevation: 8,
    },
  }),
} as const;

export const glassStyle: ViewStyle =
  Platform.OS === 'web'
    ? ({
        backdropFilter: 'saturate(180%) blur(20px)',
        WebkitBackdropFilter: 'saturate(180%) blur(20px)',
      } as any)
    : {};
