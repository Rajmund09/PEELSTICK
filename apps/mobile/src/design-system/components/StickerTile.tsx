/**
 * StickerTile - Pinterest-meets-Apple elevated sticker card.
 * Supports bundled native require() assets AND string URIs (Android, iOS & Web).
 */
import React, { useRef } from 'react';
import {
  Pressable,
  View,
  Text,
  Image,
  StyleSheet,
  Platform,
  Animated,
} from 'react-native';
import { useTheme, radii, spacing, typography, shadows } from '../tokens';
import type { LocalSticker } from '../../data/db/database';

export interface StickerTileProps {
  sticker: LocalSticker;
  onPress: (sticker: LocalSticker) => void;
  onLongPress?: (sticker: LocalSticker) => void;
  width: number;
  height: number;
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

export function resolveImageSource(uri: any): any {
  if (!uri) return null;
  if (typeof uri === 'number') return uri; // Bundled require() asset
  return { uri };
}

export const StickerTile: React.FC<StickerTileProps> = ({
  sticker,
  onPress,
  onLongPress,
  width,
  height,
  selected = false,
}) => {
  const { theme, isDark } = useTheme();
  const scale = useRef(new Animated.Value(1)).current;

  const animateTo = (val: number) => {
    Animated.spring(scale, {
      toValue: val,
      useNativeDriver: true,
      speed: 38,
      bounciness: 6,
    }).start();
  };

  const imgSrc = resolveImageSource(sticker.imageUri);
  const bgSoft = isDark ? '#202422' : '#F2F3F0';

  return (
    <Animated.View style={{ width, transform: [{ scale }] }}>
      <Pressable
        onPress={() => onPress(sticker)}
        onLongPress={() => onLongPress?.(sticker)}
        onPressIn={() => animateTo(0.95)}
        onPressOut={() => animateTo(1)}
        accessible={true}
        accessibilityRole="button"
        accessibilityLabel={`Sticker: ${sticker.altText}`}
        style={({ hovered }: any) => [
          styles.tile,
          shadows.md,
          {
            width,
            height,
            backgroundColor: bgSoft,
            borderColor: selected
              ? theme.cyan
              : hovered
                ? theme.magenta
                : isDark
                  ? 'rgba(255,255,255,0.09)'
                  : 'rgba(18,28,36,0.06)',
            borderWidth: selected ? 2.5 : 1,
          },
        ]}
      >
        {imgSrc ? (
          <Image
            source={imgSrc}
            style={styles.imagePreview}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.content}>
            <Text style={[styles.altPreview, { color: theme.press }]} numberOfLines={3}>
              {sticker.altText}
            </Text>
          </View>
        )}

        {/* Top-left subtle glass pill for vibe */}
        {sticker.classification?.vibe && (
          <View
            style={[
              styles.vibeBadge,
              {
                backgroundColor: isDark
                  ? 'rgba(18, 21, 19, 0.72)'
                  : 'rgba(255, 255, 255, 0.86)',
                borderColor: isDark
                  ? 'rgba(255,255,255,0.12)'
                  : 'rgba(18,28,36,0.08)',
              },
            ]}
          >
            <Text style={[styles.vibeBadgeText, { color: theme.press }]}>
              {sticker.classification.vibe}
            </Text>
          </View>
        )}

        {/* Remix badge */}
        {sticker.remixedFrom && (
          <View style={[styles.remixDot, { backgroundColor: theme.cyan }]}>
            <Text style={styles.remixDotText}>R</Text>
          </View>
        )}

        {/* Bottom gradient-style caption bar */}
        <View
          style={[
            styles.bottomBar,
            {
              backgroundColor: isDark
                ? 'rgba(15, 17, 16, 0.78)'
                : 'rgba(255, 255, 255, 0.88)',
            },
          ]}
        >
          <Text style={[styles.titleText, { color: theme.press }]} numberOfLines={1}>
            {sticker.altText}
          </Text>
          {sticker.classification?.subjectSubtype && (
            <Text style={[styles.subText, { color: theme.inkSecondary }]} numberOfLines={1}>
              {sticker.classification.subjectSubtype}
            </Text>
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  tile: {
    borderRadius: radii.xl,
    overflow: 'hidden',
    position: 'relative',
  },
  imagePreview: {
    width: '100%',
    height: '100%',
  },
  content: {
    flex: 1,
    padding: spacing.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  altPreview: {
    ...typography.scale.micro,
    textAlign: 'center',
    opacity: 0.78,
  },
  vibeBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    borderRadius: radii.chip,
    borderWidth: 1,
    paddingVertical: 3,
    paddingHorizontal: 9,
  },
  vibeBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
    textTransform: 'capitalize',
    letterSpacing: 0.1,
  },
  remixDot: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  remixDotText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    right: 8,
    borderRadius: radii.m,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  titleText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: -0.1,
  },
  subText: {
    fontSize: 10,
    fontWeight: '500',
    textTransform: 'lowercase',
    marginTop: 1,
  },
});
