/**
 * PrimaryButton - Duolingo-inspired tactile 3D squishy button + Matrix neon glow.
 * Has a thick solid bottom lip that physically presses down on tap with spring bounce!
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
  View,
} from 'react-native';
import { useTheme, typography, spacing, radii } from '../tokens';
import { Icon, IconName } from './Icon';

export interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'matrix';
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
  const pressY = useRef(new Animated.Value(0)).current;

  const lipDepth = size === 'sm' ? 3 : 5;

  const animatePress = (toValue: number) => {
    Animated.spring(pressY, {
      toValue,
      useNativeDriver: true,
      speed: 45,
      bounciness: 6,
    }).start();
  };

  const faceBg = disabled
    ? theme.linerDeep
    : variant === 'primary'
      ? '#FF2E97'
      : variant === 'matrix'
        ? '#00D97E'
        : variant === 'secondary'
          ? '#00B8FF'
          : variant === 'danger'
            ? '#FF4B4B'
            : theme.surface;

  const lipBg = disabled
    ? '#4A524E'
    : variant === 'primary'
      ? '#B8005F'
      : variant === 'matrix'
        ? '#009E5B'
        : variant === 'secondary'
          ? '#007FB3'
          : variant === 'danger'
            ? '#C42828'
            : isDark
              ? '#2E3531'
              : '#CBD2CC';

  const fgColor = disabled
    ? theme.inkTertiary
    : variant === 'ghost'
      ? theme.press
      : variant === 'matrix'
        ? '#071A10'
        : '#FFFFFF';

  const height = size === 'sm' ? 38 : size === 'lg' ? 54 : 48;

  return (
    <View style={[{ paddingBottom: lipDepth }, style]}>
      {/* Static 3D bottom lip */}
      <View
        style={[
          styles.lipBase,
          {
            top: lipDepth,
            height,
            backgroundColor: lipBg,
            borderRadius: radii.l,
          },
        ]}
      />
      <Animated.View style={{ transform: [{ translateY: pressY }] }}>
        <Pressable
          onPress={onPress}
          onPressIn={() => !disabled && !loading && animatePress(lipDepth - 1)}
          onPressOut={() => animatePress(0)}
          disabled={disabled || loading}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel={label}
          accessibilityHint={accessibilityHint}
          style={[
            styles.button,
            {
              height,
              backgroundColor: faceBg,
              borderRadius: radii.l,
              borderWidth: variant === 'ghost' ? 2 : 0,
              borderColor: variant === 'ghost' ? lipBg : 'transparent',
            },
          ]}
        >
          {loading ? (
            <ActivityIndicator color={fgColor} size="small" />
          ) : (
            <View style={styles.inner}>
              {icon && <Icon name={icon} size={size === 'sm' ? 15 : 18} color={fgColor} />}
              <Text
                style={[
                  styles.label,
                  {
                    color: fgColor,
                    fontSize: size === 'sm' ? 12.5 : size === 'lg' ? 15.5 : 14,
                  },
                  textStyle,
                ]}
                numberOfLines={1}
              >
                {label.toUpperCase()}
              </Text>
            </View>
          )}
        </Pressable>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  lipBase: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
  button: {
    paddingHorizontal: spacing.l,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  label: {
    ...typography.scale.label,
    fontWeight: '800',
    letterSpacing: 0.6,
    textAlign: 'center',
  },
});
