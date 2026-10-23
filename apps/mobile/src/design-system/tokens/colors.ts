/**
 * Peel Design System - Color Palette
 * Physical vinyl & silicone backing liner metaphor from docs/05-ui-ux-design-system.md
 */

export const colors = {
  light: {
    liner: '#ECEEEA', // Cool paper-grey background, not cream
    press: '#16232E', // Primary text and UI ink (deep press blue-black)
    magenta: '#EC008C', // Primary action (process magenta)
    cyan: '#00AEEF', // The die-line: selection, cut paths, progress
    yellow: '#FFD200', // Badges, Drop results, rank #1
    linerDeep: '#D9DCD6', // Dividers, disabled, secondary surfaces
    surface: '#FFFFFF',
    overlay: 'rgba(22, 35, 46, 0.4)',
  },
  dark: {
    liner: '#171A18', // Same sheet under dark room light
    press: '#EDEFEA', // Light ink
    magenta: '#FF3FA4', // Contrast-boosted magenta for dark surfaces
    cyan: '#00AEEF', // Die-line holds
    yellow: '#FFD200', // Badges hold
    linerDeep: '#2A2E2C', // Deep dividers and secondary surfaces
    surface: '#202422',
    overlay: 'rgba(0, 0, 0, 0.6)',
  },
} as const;

export type ColorTheme = typeof colors.light;
