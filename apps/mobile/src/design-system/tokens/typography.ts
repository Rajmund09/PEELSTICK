/**
 * Peel Design System - Typography Tokens
 * Bricolage Grotesque (Display) + Figtree (Text)
 * Modular scale, ratio 1.25, base 16. From docs/05-ui-ux-design-system.md
 */

export const typography = {
  fonts: {
    display: 'BricolageGrotesque',
    text: 'Figtree',
  },
  scale: {
    displayXl: {
      fontSize: 44,
      lineHeight: 42,
      fontFamily: 'BricolageGrotesque',
      fontWeight: '700' as const,
      letterSpacing: -0.88, // -0.02em
    },
    displayL: {
      fontSize: 32,
      lineHeight: 34,
      fontFamily: 'BricolageGrotesque',
      fontWeight: '700' as const,
      letterSpacing: -0.64,
    },
    displayM: {
      fontSize: 24,
      lineHeight: 28,
      fontFamily: 'BricolageGrotesque',
      fontWeight: '600' as const,
      letterSpacing: -0.48,
    },
    bodyL: {
      fontSize: 18,
      lineHeight: 27,
      fontFamily: 'Figtree',
      fontWeight: '400' as const,
    },
    body: {
      fontSize: 16,
      lineHeight: 24,
      fontFamily: 'Figtree',
      fontWeight: '400' as const,
    },
    bodyS: {
      fontSize: 14,
      lineHeight: 20,
      fontFamily: 'Figtree',
      fontWeight: '400' as const,
    },
    label: {
      fontSize: 13,
      lineHeight: 16,
      fontFamily: 'Figtree',
      fontWeight: '600' as const,
    },
    micro: {
      fontSize: 11,
      lineHeight: 14,
      fontFamily: 'Figtree',
      fontWeight: '500' as const,
    },
  },
} as const;
