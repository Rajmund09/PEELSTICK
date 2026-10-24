/**
 * FilterChip - Design System Component
 * Powers the Category Filter Rail and Vibe Chips
 * From docs/04-information-architecture.md & docs/05-ui-ux-design-system.md
 */

import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  useColorScheme,
} from 'react-native';
import { colors, typography, spacing, radii } from '../tokens';

export interface FilterChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  count?: number;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const FilterChip: React.FC<FilterChipProps> = ({
  label,
  selected,
  onPress,
  count,
  style,
  textStyle,
}) => {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? colors.dark : colors.light;

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={onPress}
      accessible={true}
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      accessibilityLabel={`${label}${count !== undefined ? `, ${count} items` : ''}`}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? theme.press : 'transparent',
          borderColor: selected ? theme.press : theme.linerDeep,
        },
        style,
      ]}
    >
      <Text
        style={[
          styles.text,
          {
            color: selected ? (scheme === 'dark' ? theme.liner : '#FFFFFF') : theme.press,
            fontWeight: selected ? '600' : '500',
          },
          textStyle,
        ]}
      >
        {label}
      </Text>
      {count !== undefined && count > 0 && (
        <Text
          style={[
            styles.count,
            {
              color: selected
                ? scheme === 'dark'
                  ? theme.liner
                  : '#FFFFFF'
                : theme.press,
              opacity: 0.65,
            },
          ]}
        >
          {count}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  chip: {
    height: 34,
    paddingHorizontal: spacing.m,
    borderRadius: radii.chip,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.xs,
  },
  text: {
    ...typography.scale.label,
    fontSize: 13,
  },
  count: {
    ...typography.scale.micro,
    marginLeft: spacing.xxs,
    fontVariant: ['tabular-nums'],
  },
});
