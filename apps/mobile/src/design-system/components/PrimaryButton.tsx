/**
 * PrimaryButton - Design System Component
 * Apple-grade tactile CTA with subtle press scale and process magenta accent.
 */
import React, { useRef } from 'react';
import {
  Pressable,
  Text,
  StyleSheet,
  ActivityIndicator,
  Animated,
  StyleProp,
  ViewStyle,
  TextStyle,
  Platform,
  View,
} from 'react-native';
import { useTheme, typography, spacing, radii, shadows } from '../tokens';
import { Icon, IconName } from './Icon';

export interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  accessibilityHint?: string;
}

export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  label,
  onPress,
  disabled = false,
  loading = false,
  variant = 'primary',
  size = 'md',
  icon,
  style,
  textStyle,
  accessibilityHint,
}) => {
  const { theme, isDark } = useTheme();
  const scale = useRef(new Animated.Value(1)).current;

  const animateTo = (val: number) => {
    Animated.spring(scale, {
      toValue: val,
      useNativeDriver: Platform.OS !== 'web',
      speed: 40,
      bounciness: 4,
    }).start();
  };

  const bgColor = disabled
    ? theme.linerDeep
    : variant === 'primary'
      ? theme.magenta
      : variant === 'secondary'
        ? theme.press
        : variant === 'danger'
          ? theme.dangerSoft
          : theme.linerAlt;

  const fgColor = disabled
    ? theme.inkTertiary
    : variant === 'primary'
      ? '#FFFFFF'
      : variant === 'secondary'
        ? isDark
          ? '#0F1110'
          : '#FFFFFF'
        : variant === 'danger'
          ? theme.danger
          : theme.press;

  const height = size === 'sm' ? 36 : size === 'lg' ? 52 : 46;

  return (
    <Animated.View style={[{ transform: [{ scale }] }, style]}>
      <Pressable
        onPress={onPress}
        onPressIn={() => !disabled && !loading && animateTo(0.97)}
        onPressOut={() => animateTo(1)}
        disabled={disabled || loading}
        accessible={true}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint={accessibilityHint}
        style={({ hovered }: any) => [
          styles.button,
          variant === 'primary' && !disabled && shadows.magentaGlow,
          {
            height,
            backgroundColor: bgColor,
            opacity: hovered && !disabled ? 0.92 : 1,
            borderWidth: variant === 'ghost' ? 1 : 0,
            borderColor: theme.borderSubtle,
            cursor: disabled ? 'not-allowed' : 'pointer',
          } as any,
        ]}
      >
        {loading ? (
          <ActivityIndicator color={fgColor} size="small" />
        ) : (
          <View style={styles.inner}>
            {icon && <Icon name={icon} size={size === 'sm' ? 14 : 16} color={fgColor} strokeWidth={2.2} />}
            <Text
              style={[
                styles.label,
                {
                  color: fgColor,
                  fontSize: size === 'sm' ? 12.5 : size === 'lg' ? 15 : 14,
                },
                textStyle,
              ]}
              numberOfLines={1}
            >
              {label}
            </Text>
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: spacing.l,
    borderRadius: radii.chip,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  label: {
    ...typography.scale.label,
    textAlign: 'center',
    letterSpacing: -0.1,
  },
});
