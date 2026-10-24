/**
 * StickerTile - Design System Component
 * Fixed-height cell in the Workshop library grid (60fps target for 2,000 items)
 * From docs/03-feature-spec.md & docs/05-ui-ux-design-system.md
 */

import React from 'react';
import {
  TouchableOpacity,
  View,
  Text,
  Image,
  StyleSheet,
  useColorScheme,
} from 'react-native';
import { colors, radii, spacing, typography } from '../tokens';
import type { LocalSticker } from '../../data/db/database';

export interface StickerTileProps {
  sticker: LocalSticker;
  onPress: (sticker: LocalSticker) => void;
  onLongPress: (sticker: LocalSticker) => void;
  size?: number;
}

export const StickerTile: React.FC<StickerTileProps> = ({
  sticker,
  onPress,
  onLongPress,
  size = 104,
}) => {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? colors.dark : colors.light;

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => onPress(sticker)}
      onLongPress={() => onLongPress(sticker)}
      accessible={true}
      accessibilityRole="button"
      accessibilityLabel={`Sticker: ${sticker.altText}`}
      accessibilityHint="Double tap to open actions, tap and hold for quick menu"
      style={[
        styles.tile,
        {
          width: size,
          height: size,
          backgroundColor: theme.surface,
          borderColor: theme.linerDeep,
        },
      ]}
    >
      {/* Background checkerboard hint */}
      <View style={styles.miniChecker}>
        <View
          style={[
            styles.quadrant,
            { backgroundColor: scheme === 'dark' ? '#272B28' : '#F0F2ED' },
          ]}
        />
        <View
          style={[
            styles.quadrant,
            { backgroundColor: scheme === 'dark' ? '#1F2220' : '#E8EBE5' },
          ]}
        />
      </View>

      {/* Render Image or Alt Text Preview */}
      {sticker.imageUri ? (
        <Image
          source={{ uri: sticker.imageUri }}
          style={styles.imagePreview}
          resizeMode="contain"
        />
      ) : (
        <View style={styles.content}>
          <Text style={[styles.altPreview, { color: theme.press }]} numberOfLines={2}>
            {sticker.altText}
          </Text>
        </View>
      )}

      {/* Subtype Badge */}
      {sticker.classification && (
        <View
          style={[
            styles.badge,
            {
              backgroundColor: theme.liner,
              borderColor: theme.linerDeep,
            },
          ]}
        >
          <Text style={[styles.badgeText, { color: theme.press }]}>
            {sticker.classification.subjectSubtype}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  tile: {
    borderRadius: radii.m,
    borderWidth: 1,
    overflow: 'hidden',
    margin: spacing.xxs,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  miniChecker: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.6,
  },
  quadrant: {
    flex: 1,
  },
  imagePreview: {
    width: '82%',
    height: '82%',
    zIndex: 2,
  },
  content: {
    padding: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  altPreview: {
    ...typography.scale.micro,
    textAlign: 'center',
    opacity: 0.8,
  },
  badge: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    right: 4,
    borderRadius: radii.s,
    borderWidth: 0.5,
    paddingVertical: 1,
    paddingHorizontal: 4,
    alignItems: 'center',
    zIndex: 3,
  },
  badgeText: {
    ...typography.scale.micro,
    fontSize: 9,
    textTransform: 'lowercase',
  },
});
