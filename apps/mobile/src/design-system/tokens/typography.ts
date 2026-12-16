/**
 * Peel Design System - Typography Tokens
 * Bricolage Grotesque (Display) + Figtree (Text) with crisp Apple system fallbacks.
 */
import { Platform } from 'react-native';

const displayFont = Platform.select({
  web: '"Bricolage Grotesque", -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", sans-serif',
  ios: 'System',
  android: 'sans-serif',
  default: 'System',
});

const textFont = Platform.select({
  web: '"Figtree", -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", "Segoe UI", sans-serif',
  ios: 'System',
  android: 'sans-serif',
  default: 'System',
});

export const typography = {
  fonts: {
    display: displayFont,
    text: textFont,
  },
  scale: {
    displayXl: {
      fontSize: 40,
      lineHeight: 44,
      fontFamily: displayFont,
      fontWeight: '700' as const,
      letterSpacing: -1.1,
    },
    displayL: {
      fontSize: 30,
      lineHeight: 34,
      fontFamily: displayFont,
      fontWeight: '700' as const,
      letterSpacing: -0.75,
    },
    displayM: {
      fontSize: 22,
      lineHeight: 26,
      fontFamily: displayFont,
      fontWeight: '700' as const,
      letterSpacing: -0.5,
    },
    title: {
      fontSize: 18,
      lineHeight: 23,
      fontFamily: displayFont,
      fontWeight: '600' as const,
      letterSpacing: -0.3,
    },
    bodyL: {
      fontSize: 17,
      lineHeight: 24,
      fontFamily: textFont,
      fontWeight: '400' as const,
      letterSpacing: -0.15,
    },
    body: {
      fontSize: 15,
      lineHeight: 22,
      fontFamily: textFont,
      fontWeight: '400' as const,
      letterSpacing: -0.1,
    },
    bodyS: {
      fontSize: 13.5,
      lineHeight: 19,
      fontFamily: textFont,
      fontWeight: '400' as const,
    },
    label: {
      fontSize: 13,
      lineHeight: 16,
      fontFamily: textFont,
      fontWeight: '600' as const,
      letterSpacing: -0.05,
    },
    micro: {
      fontSize: 11,
      lineHeight: 14,
      fontFamily: textFont,
      fontWeight: '600' as const,
      letterSpacing: 0.15,
    },
  },
} as const;
