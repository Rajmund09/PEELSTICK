/**
 * FilterChip - Design System Component
 * Apple-style pill toggle for Category rails, Vibes, and Feed filters.
 */
import React from 'react';
import { Pressable, Text, StyleSheet, ViewStyle, TextStyle, Platform } from 'react-native';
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

  const activeBg =
    accent === 'magenta' ? theme.magenta : accent === 'cyan' ? theme.cyan : theme.press;
  const activeFg =
    accent === 'press' ? (isDark ? theme.liner : '#FFFFFF') : '#FFFFFF';

  return (
    <Pressable
      onPress={onPress}
      accessible={true}
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      accessibilityLabel={`${label}${count !== undefined ? `, ${count} items` : ''}`}
      style={({ hovered, pressed }: any) => [
        styles.chip,
        {
          height: size === 'sm' ? 30 : 34,
          paddingHorizontal: size === 'sm' ? spacing.s : spacing.m,
          backgroundColor: selected
            ? activeBg
            : hovered
              ? theme.linerAlt
              : theme.surface,
          borderColor: selected ? activeBg : theme.borderSubtle,
          transform: [{ scale: pressed ? 0.96 : 1 }],
          ...(Platform.OS === 'web' ? { cursor: 'pointer', transition: 'all 140ms ease' } : {}),
        } as any,
        style,
      ]}
    >
      <Text
        style={[
          styles.text,
          {
            color: selected ? activeFg : theme.press,
            fontSize: size === 'sm' ? 12 : 13,
            fontWeight: selected ? '600' : '500',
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
            {
              color: selected ? activeFg : theme.inkTertiary,
              opacity: selected ? 0.8 : 1,
            },
          ]}
        >
          {count}
        </Text>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  chip: {
    borderRadius: radii.chip,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.xs,
  },
  text: {
    ...typography.scale.label,
  },
  count: {
    ...typography.scale.micro,
    marginLeft: 5,
    fontVariant: ['tabular-nums'],
  },
});
