/**
 * Peel Design System - Color Palette & Surface System
 * Physical vinyl & silicone backing liner metaphor with Apple-grade contrast and tonal depth.
 */

export const colors = {
  light: {
    // Core Surfaces
    liner: '#F2F3F0', // Crisp silicone backing paper
    linerAlt: '#E8EAE5', // Recessed rail / input well
    surface: '#FFFFFF', // Elevated vinyl card
    surfaceElevated: '#FFFFFF', // Sheet & popover surface
    surfaceGlass: 'rgba(255, 255, 255, 0.78)', // Frosted header / tab bar
    linerDeep: '#DFE2DC', // Hairline dividers & inactive tracks
    borderSubtle: 'rgba(22, 35, 46, 0.08)',
    borderStrong: 'rgba(22, 35, 46, 0.16)',

    // Typography Ink
    press: '#121C24', // Primary deep press blue-black ink
    inkSecondary: '#4A5660', // High-contrast secondary copy
    inkTertiary: '#7B8790', // Subtle metadata / captions

    // Signature Peel Accents
    magenta: '#EC008C', // Process magenta primary CTA
    magentaSoft: 'rgba(236, 0, 140, 0.10)',
    cyan: '#009EE0', // Die-line cyan selection / cut path
    cyanSoft: 'rgba(0, 158, 224, 0.11)',
    yellow: '#FFD200', // Weekly Drop / rank #1 badge
    yellowSoft: 'rgba(255, 210, 0, 0.22)',
    yellowInk: '#1A1600',

    // Semantic
    success: '#178A5B',
    successSoft: 'rgba(23, 138, 91, 0.12)',
    danger: '#D92D20',
    dangerSoft: 'rgba(217, 45, 32, 0.10)',

    // Checkerboard
    checkerA: '#ECEEE9',
    checkerB: '#F7F8F6',

    // Overlays
    overlay: 'rgba(18, 28, 36, 0.42)',
    shadowColor: '#0E171E',
  },
  dark: {
    // Core Surfaces
    liner: '#0F1110', // Deep dark-room mat
    linerAlt: '#171A18', // Recessed well
    surface: '#1A1D1B', // Card surface
    surfaceElevated: '#222624', // Sheet & popover
    surfaceGlass: 'rgba(22, 25, 23, 0.80)', // Frosted bar
    linerDeep: '#2B302D', // Hairlines
    borderSubtle: 'rgba(237, 239, 234, 0.09)',
    borderStrong: 'rgba(237, 239, 234, 0.18)',

    // Typography Ink
    press: '#F2F4F0', // Crisp off-white ink
    inkSecondary: '#A8B1AB',
    inkTertiary: '#737D77',

    // Signature Peel Accents
    magenta: '#FF3FA4', // Contrast-boosted magenta
    magentaSoft: 'rgba(255, 63, 164, 0.16)',
    cyan: '#29B6F6', // Bright die-line cyan
    cyanSoft: 'rgba(41, 182, 246, 0.15)',
    yellow: '#FFD200',
    yellowSoft: 'rgba(255, 210, 0, 0.18)',
    yellowInk: '#161300',

    // Semantic
    success: '#34D399',
    successSoft: 'rgba(52, 211, 153, 0.15)',
    danger: '#F97066',
    dangerSoft: 'rgba(249, 112, 102, 0.15)',

    // Checkerboard
    checkerA: '#1F2321',
    checkerB: '#181B19',

    // Overlays
    overlay: 'rgba(0, 0, 0, 0.65)',
    shadowColor: '#000000',
  },
} as const;

export type ThemeMode = 'system' | 'light' | 'dark';
export type ColorTheme = { [K in keyof typeof colors.light]: string };
