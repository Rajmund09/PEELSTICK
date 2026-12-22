/**
 * StickerTile - Design System Component
 * Elevated physical vinyl card with true transparency checkerboard and hover lift.
 */
import React from 'react';
import {
  Pressable,
  View,
  Text,
  Image,
  StyleSheet,
  Platform,
} from 'react-native';
import { useTheme, radii, spacing, typography, shadows } from '../tokens';
import type { LocalSticker } from '../../data/db/database';

export interface StickerTileProps {
  sticker: LocalSticker;
  onPress: (sticker: LocalSticker) => void;
  onLongPress?: (sticker: LocalSticker) => void;
  size?: number;
  selected?: boolean;
}

export const CheckerboardBackground: React.FC<{ cellSize?: number }> = ({ cellSize = 14 }) => {
  const { theme } = useTheme();

  if (Platform.OS === 'web') {
    const svg = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${cellSize * 2}' height='${cellSize * 2}'%3E%3Crect width='${cellSize}' height='${cellSize}' fill='${encodeURIComponent(theme.checkerA)}'/%3E%3Crect x='${cellSize}' y='${cellSize}' width='${cellSize}' height='${cellSize}' fill='${encodeURIComponent(theme.checkerA)}'/%3E%3Crect x='${cellSize}' width='${cellSize}' height='${cellSize}' fill='${encodeURIComponent(theme.checkerB)}'/%3E%3Crect y='${cellSize}' width='${cellSize}' height='${cellSize}' fill='${encodeURIComponent(theme.checkerB)}'/%3E%3C/svg%3E")`;
    return (
      <View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFillObject,
          { backgroundImage: svg, backgroundRepeat: 'repeat' } as any,
        ]}
      />
    );
  }

  return (
    <View style={[StyleSheet.absoluteFillObject, { backgroundColor: theme.checkerA }]} pointerEvents="none">
      <View style={{ flex: 1, flexDirection: 'row' }}>
        <View style={{ flex: 1, backgroundColor: theme.checkerB }} />
        <View style={{ flex: 1 }} />
      </View>
      <View style={{ flex: 1, flexDirection: 'row' }}>
        <View style={{ flex: 1 }} />
        <View style={{ flex: 1, backgroundColor: theme.checkerB }} />
      </View>
    </View>
  );
};

export const StickerTile: React.FC<StickerTileProps> = ({
  sticker,
  onPress,
  onLongPress,
  size = 120,
  selected = false,
}) => {
  const { theme, isDark } = useTheme();

  return (
    <Pressable
      onPress={() => onPress(sticker)}
      onLongPress={() => onLongPress?.(sticker)}
      accessible={true}
      accessibilityRole="button"
      accessibilityLabel={`Sticker: ${sticker.altText}`}
      style={({ hovered, pressed }: any) => [
        styles.tile,
        shadows.sm,
        {
          width: size,
          height: size,
          backgroundColor: theme.surface,
          borderColor: selected ? theme.cyan : hovered ? theme.borderStrong : theme.borderSubtle,
          borderWidth: selected ? 2 : 1,
          transform: [
            { scale: pressed ? 0.96 : hovered ? 1.02 : 1 },
          ],
          ...(Platform.OS === 'web'
            ? { cursor: 'pointer', transition: 'transform 160ms cubic-bezier(0.2, 0.9, 0.3, 1), border-color 140ms ease, box-shadow 160ms ease' }
            : {}),
        } as any,
      ]}
    >
      <CheckerboardBackground cellSize={12} />

      {/* Gloss sheen */}
      <View
        pointerEvents="none"
        style={[
          styles.gloss,
          { backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.35)' },
        ]}
      />

      {sticker.imageUri ? (
        <Image
          source={{ uri: sticker.imageUri }}
          style={styles.imagePreview}
          resizeMode="contain"
        />
      ) : (
        <View style={styles.content}>
          <Text style={[styles.altPreview, { color: theme.press }]} numberOfLines={3}>
            {sticker.altText}
          </Text>
        </View>
      )}

      {/* Vibe dot indicator */}
      {sticker.classification?.vibe && (
        <View
          style={[
            styles.vibeTag,
            {
              backgroundColor: isDark ? 'rgba(20, 23, 21, 0.85)' : 'rgba(255, 255, 255, 0.88)',
              borderColor: theme.borderSubtle,
            },
          ]}
        >
          <Text style={[styles.vibeTagText, { color: theme.press }]} numberOfLines={1}>
            {sticker.classification.subjectSubtype}
          </Text>
        </View>
      )}

      {/* Remix attribution pill */}
      {sticker.remixedFrom && (
        <View style={[styles.remixDot, { backgroundColor: theme.cyan }]}>
          <Text style={styles.remixDotText}>R</Text>
        </View>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  tile: {
    borderRadius: radii.l,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  gloss: {
    position: 'absolute',
    top: -20,
    left: -20,
    right: -20,
    height: '45%',
    transform: [{ rotate: '-10deg' }],
    zIndex: 1,
  },
  imagePreview: {
    width: '80%',
    height: '80%',
    zIndex: 2,
  },
  content: {
    padding: spacing.s,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  altPreview: {
    ...typography.scale.micro,
    textAlign: 'center',
    opacity: 0.78,
  },
  vibeTag: {
    position: 'absolute',
    bottom: 6,
    left: 6,
    maxWidth: '88%',
    borderRadius: radii.chip,
    borderWidth: 1,
    paddingVertical: 2,
    paddingHorizontal: 7,
    zIndex: 3,
  },
  vibeTagText: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.1,
    textTransform: 'lowercase',
  },
  remixDot: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 4,
  },
  remixDotText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
  },
});
