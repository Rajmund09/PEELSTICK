/**
 * Peel Design System - Spacing, Radii and Motion Tokens
 * 4pt base grid & signature Peel animation curve from docs/05-ui-ux-design-system.md
 */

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
} as const;

export const radii = {
  none: 0,
  s: 4,
  m: 8,
  l: 12,
  xl: 16,
  chip: 20,
  full: 9999,
} as const;

export const motion = {
  // Signature Peel corner curl animation
  peel: {
    duration: 260, // ms
    easing: [0.2, 0.9, 0.3, 1.0] as const, // Spring-assisted separation
  },
  press: {
    duration: 120,
  },
  fade: {
    duration: 180,
  },
} as const;
