/**
 * Toast - Apple-style floating frosted pill notification
 */
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View, Platform } from 'react-native';
import { useTheme, radii, spacing, typography, shadows, glassStyle } from '../tokens';
import { Icon } from './Icon';

export type ToastTone = 'default' | 'success' | 'danger';

export interface ToastMessage {
  id: number;
  text: string;
  tone?: ToastTone;
}

export const Toast: React.FC<{ message: ToastMessage | null; onHide: () => void }> = ({
  message,
  onHide,
}) => {
  const { theme, isDark } = useTheme();
  const translateY = useRef(new Animated.Value(-24)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!message) return;
    translateY.setValue(-24);
    opacity.setValue(0);

    Animated.parallel([
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: Platform.OS !== 'web',
        damping: 18,
        stiffness: 260,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 180,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start();

    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 0,
          duration: 220,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(translateY, {
          toValue: -16,
          duration: 220,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]).start(() => onHide());
    }, 2600);

    return () => clearTimeout(timer);
  }, [message?.id]);

  if (!message) return null;

  const iconColor =
    message.tone === 'success'
      ? theme.success
      : message.tone === 'danger'
        ? theme.danger
        : theme.magenta;

  return (
    <View style={styles.wrapper} pointerEvents="none">
      <Animated.View
        style={[
          styles.pill,
          glassStyle,
          shadows.lg,
          {
            backgroundColor: isDark ? 'rgba(30, 34, 32, 0.92)' : 'rgba(255, 255, 255, 0.92)',
            borderColor: theme.borderStrong,
            opacity,
            transform: [{ translateY }],
          },
        ]}
      >
        <Icon
          name={message.tone === 'danger' ? 'close' : message.tone === 'success' ? 'check' : 'sparkles'}
          size={15}
          color={iconColor}
          strokeWidth={2.4}
        />
        <Text style={[styles.text, { color: theme.press }]} numberOfLines={2}>
          {message.text}
        </Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    top: Platform.OS === 'web' ? 20 : 58,
    left: 16,
    right: 16,
    alignItems: 'center',
    zIndex: 9999,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.m,
    paddingVertical: 10,
    borderRadius: radii.chip,
    borderWidth: 1,
    maxWidth: 420,
  },
  text: {
    ...typography.scale.label,
    fontSize: 13,
  },
});
