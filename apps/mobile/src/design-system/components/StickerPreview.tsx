/**
 * StickerPreview - Design System Component
 * Physical vinyl sticker with checkerboard backdrop, cyan die-line, and gloss finish
 * From docs/05-ui-ux-design-system.md
 */

import React from 'react';
import { View, StyleSheet, ViewStyle, useColorScheme, Text } from 'react-native';
import { colors, radii, spacing, typography } from '../tokens';

export interface StickerPreviewProps {
  size?: number;
  showDieLine?: boolean;
  dieLineDashed?: boolean;
  altText?: string;
  style?: ViewStyle;
  children?: React.ReactNode;
}

export const StickerPreview: React.FC<StickerPreviewProps> = ({
  size = 280,
  showDieLine = true,
  dieLineDashed = false,
  altText,
  style,
  children,
}) => {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? colors.dark : colors.light;

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          backgroundColor: theme.linerDeep,
        },
        style,
      ]}
      accessible={true}
      accessibilityRole="image"
      accessibilityLabel={altText || 'Sticker preview'}
    >
      {/* Checkerboard Pattern Grid */}
      <View style={styles.checkerboard}>
        {[0, 1, 2, 3].map(row => (
          <View key={row} style={styles.checkerRow}>
            {[0, 1, 2, 3].map(col => (
              <View
                key={col}
                style={[
                  styles.checkerCell,
                  {
                    backgroundColor:
                      (row + col) % 2 === 0
                        ? scheme === 'dark'
                          ? '#232725'
                          : '#E3E6E1'
                        : scheme === 'dark'
                          ? '#1A1D1B'
                          : '#F2F4F0',
                  },
                ]}
              />
            ))}
          </View>
        ))}
      </View>

      {/* Die-line Cut Boundary */}
      <View
        style={[
          styles.dieLineFrame,
          {
            borderColor: showDieLine ? theme.cyan : 'transparent',
            borderStyle: dieLineDashed ? 'dashed' : 'solid',
          },
        ]}
      >
        {children ? (
          children
        ) : (
          <View style={styles.placeholderContainer}>
            <Text style={[styles.placeholderText, { color: theme.press }]}>
              {altText || '512×512 WebP'}
            </Text>
          </View>
        )}
      </View>

      {/* Subtle 8% Vinyl Gloss Diagonal Sweep */}
      <View style={styles.glossOverlay} pointerEvents="none" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: radii.l,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkerboard: {
    ...StyleSheet.absoluteFillObject,
  },
  checkerRow: {
    flex: 1,
    flexDirection: 'row',
  },
  checkerCell: {
    flex: 1,
  },
  dieLineFrame: {
    width: '88%',
    height: '88%',
    borderWidth: 1.5,
    borderRadius: radii.m,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  placeholderContainer: {
    padding: spacing.m,
    alignItems: 'center',
  },
  placeholderText: {
    ...typography.scale.label,
    opacity: 0.6,
  },
  glossOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    transform: [{ rotate: '45deg' }, { scale: 1.8 }],
    zIndex: 3,
  },
});
