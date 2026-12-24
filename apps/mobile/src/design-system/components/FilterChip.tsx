/**
 * FilterChip - Duolingo-style 3D pill toggle with crisp tactile lip & spring press.
 */
import React, { useRef } from 'react';
import { Pressable, Text, StyleSheet, ViewStyle, TextStyle, Animated, View } from 'react-native';
import { useTheme, typography, spacing, radii } from '../tokens';

export interface FilterChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  count?: number;
  size?: 'sm' | 'md';
  accent?: 'press' | 'magenta' | 'cyan';
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const FilterChip: React.FC<FilterChipProps> = ({
  label,
  selected,
  onPress,
  count,
  size = 'md',
  accent = 'press',
  style,
  textStyle,
}) => {
  const { theme, isDark } = useTheme();
  const pressY = useRef(new Animated.Value(0)).current;

  const activeBg =
    accent === 'magenta' ? '#FF2E97' : accent === 'cyan' ? '#00D97E' : '#00B8FF';
  const activeLip =
    accent === 'magenta' ? '#B8005F' : accent === 'cyan' ? '#009E5B' : '#007FB3';
  const activeFg = accent === 'cyan' ? '#061A10' : '#FFFFFF';

  const bg = selected ? activeBg : theme.surface;
  const lip = selected ? activeLip : isDark ? '#2D3430' : '#D0D6D1';
  const fg = selected ? activeFg : theme.press;
  const h = size === 'sm' ? 32 : 36;

  return (
    <View style={[styles.wrap, style]}>
      <View
        style={[
          styles.lip,
          {
            top: 3,
            height: h,
            backgroundColor: lip,
            borderRadius: radii.m,
          },
        ]}
      />
      <Animated.View style={{ transform: [{ translateY: pressY }] }}>
        <Pressable
          onPress={onPress}
          onPressIn={() =>
            Animated.spring(pressY, { toValue: 2, useNativeDriver: true, speed: 50 }).start()
          }
          onPressOut={() =>
            Animated.spring(pressY, { toValue: 0, useNativeDriver: true, speed: 40, bounciness: 6 }).start()
          }
          accessible={true}
          accessibilityRole="tab"
          accessibilityState={{ selected }}
          style={[
            styles.chip,
            {
              height: h,
              paddingHorizontal: size === 'sm' ? spacing.s : spacing.m,
              backgroundColor: bg,
              borderColor: selected ? activeLip : lip,
              borderWidth: 1.5,
              borderRadius: radii.m,
            },
          ]}
        >
          <Text
            style={[
              styles.text,
              {
                color: fg,
                fontSize: size === 'sm' ? 12 : 13,
                fontWeight: selected ? '800' : '600',
              },
              textStyle,
            ]}
            numberOfLines={1}
          >
            {label}
          </Text>
          {count !== undefined && count > 0 && (
            <Text
              style={[
                styles.count,
                { color: fg, opacity: selected ? 0.85 : 0.6 },
              ]}
            >
              {count}
            </Text>
          )}
        </Pressable>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    marginRight: spacing.xs,
    paddingBottom: 3,
  },
  lip: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    ...typography.scale.label,
  },
  count: {
    ...typography.scale.micro,
    marginLeft: 5,
    fontVariant: ['tabular-nums'],
    fontWeight: '700',
  },
});
