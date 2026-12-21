/**
 * Peel Design System - Color Palette (Matrix Obsidian + Duolingo Vibrant Pop)
 */
export const colors = {
  light: {
    liner: '#F4F6F4',
    linerAlt: '#E7ECE8',
    surface: '#FFFFFF',
    surfaceElevated: '#FFFFFF',
    surfaceGlass: 'rgba(255, 255, 255, 0.86)',
    linerDeep: '#D8DFDA',
    borderSubtle: 'rgba(12, 24, 18, 0.08)',
    borderStrong: 'rgba(12, 24, 18, 0.16)',

    press: '#0E1914',
    inkSecondary: '#44554C',
    inkTertiary: '#73857B',

    magenta: '#FF2E97',
    magentaSoft: 'rgba(255, 46, 151, 0.12)',
    cyan: '#00A8E8',
    cyanSoft: 'rgba(0, 168, 232, 0.12)',
    yellow: '#FFD000',
    yellowSoft: 'rgba(255, 208, 0, 0.22)',
    yellowInk: '#1A1400',

    success: '#00B86B',
    successSoft: 'rgba(0, 184, 107, 0.14)',
    danger: '#FF4B4B',
    dangerSoft: 'rgba(255, 75, 75, 0.12)',

    checkerA: '#E8EDE9',
    checkerB: '#F7FAF7',

    overlay: 'rgba(7, 15, 11, 0.50)',
    shadowColor: '#07120D',
  },
  dark: {
    liner: '#0A0F0D', // Deep Matrix obsidian
    linerAlt: '#111815', // Recessed dark well
    surface: '#151E1A', // Tactile card face
    surfaceElevated: '#1A2520', // Elevated sheet / modal
    surfaceGlass: 'rgba(10, 15, 13, 0.88)',
    linerDeep: '#24332C',
    borderSubtle: 'rgba(0, 217, 126, 0.14)',
    borderStrong: 'rgba(0, 217, 126, 0.28)',

    press: '#F0F7F3',
    inkSecondary: '#9AB2A6',
    inkTertiary: '#637A6E',

    magenta: '#FF2E97',
    magentaSoft: 'rgba(255, 46, 151, 0.18)',
    cyan: '#00D97E', // Matrix neon emerald!
    cyanSoft: 'rgba(0, 217, 126, 0.16)',
    yellow: '#FFD000',
    yellowSoft: 'rgba(255, 208, 0, 0.18)',
    yellowInk: '#1A1400',

    success: '#00E676',
    successSoft: 'rgba(0, 230, 118, 0.16)',
    danger: '#FF5252',
    dangerSoft: 'rgba(255, 82, 82, 0.16)',

    checkerA: '#16201B',
    checkerB: '#0F1613',

    overlay: 'rgba(0, 0, 0, 0.72)',
    shadowColor: '#000000',
  },
} as const;

export type ThemeMode = 'system' | 'light' | 'dark';
export type ColorTheme = { [K in keyof typeof colors.light]: string };
