/**
 * StickerPreview - Design System Component
 * Physical vinyl sticker preview with checkerboard backdrop, cyan die-line, and gloss finish.
 */
import React from 'react';
import { View, StyleSheet, ViewStyle, Text } from 'react-native';
import { useTheme, radii, spacing, typography } from '../tokens';
import { CheckerboardBackground } from './StickerTile';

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
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          backgroundColor: theme.surface,
          borderColor: theme.borderSubtle,
        },
        style,
      ]}
      accessible={true}
      accessibilityRole="image"
      accessibilityLabel={altText || 'Sticker preview'}
    >
      <CheckerboardBackground cellSize={14} />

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
            <Text style={[styles.placeholderText, { color: theme.inkSecondary }]}>
              {altText || '512×512 WebP'}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.glossOverlay} pointerEvents="none" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: radii.l,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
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
    opacity: 0.7,
  },
  glossOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    transform: [{ rotate: '45deg' }, { scale: 1.8 }],
    zIndex: 3,
  },
});
