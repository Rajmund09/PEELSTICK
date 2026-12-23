/**
 * PeelLoader - Apple/Samsung-grade smooth animated spinner, scanning overlay & skeleton shimmer.
 */
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { useTheme, radii, typography, spacing } from '../tokens';

export const PeelSpinner: React.FC<{
  size?: number;
  label?: string;
  accentColor?: string;
}> = ({ size = 44, label, accentColor }) => {
  const { theme } = useTheme();
  const spin = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
    const spinLoop = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: 950,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.08,
          duration: 600,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.85,
          duration: 600,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );
    spinLoop.start();
    pulseLoop.start();
    return () => {
      spinLoop.stop();
      pulseLoop.stop();
    };
  }, []);

  const rotate = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const color = accentColor || theme.magenta;

  return (
    <View style={styles.spinnerWrap}>
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View
          style={[
            styles.pulseHalo,
            {
              width: size + 12,
              height: size + 12,
              borderRadius: (size + 12) / 2,
              backgroundColor: `${color}1A`,
              transform: [{ scale: pulse }],
            },
          ]}
        />
        <Animated.View
          style={[
            styles.ring,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              borderColor: `${color}28`,
              borderTopColor: color,
              borderRightColor: theme.cyan,
              transform: [{ rotate }],
            },
          ]}
        />
      </View>
      {label ? (
        <Text style={[styles.spinnerLabel, { color: theme.press }]}>{label}</Text>
      ) : null}
    </View>
  );
};

/** Smooth sweeping scanline overlay for Cutout Studio AI Peel processing */
export const ScanBeamOverlay: React.FC<{ active: boolean; label?: string }> = ({
  active,
  label = 'Analyzing edges…',
}) => {
  const { theme, isDark } = useTheme();
  const sweep = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!active) {
      Animated.timing(fade, { toValue: 0, duration: 180, useNativeDriver: true }).start();
      return;
    }
    fade.setValue(1);
    sweep.setValue(0);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(sweep, {
          toValue: 1,
          duration: 1100,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(sweep, {
          toValue: 0,
          duration: 1100,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [active]);

  if (!active) return null;

  const translateY = sweep.interpolate({
    inputRange: [0, 1],
    outputRange: [-130, 130],
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.scanBackdrop,
        {
          backgroundColor: isDark ? 'rgba(10,12,11,0.52)' : 'rgba(255,255,255,0.58)',
          opacity: fade,
        },
      ]}
    >
      <Animated.View
        style={[
          styles.scanBeam,
          {
            backgroundColor: theme.cyan,
            shadowColor: theme.cyan,
            transform: [{ translateY }],
          },
        ]}
      />
      <View
        style={[
          styles.scanPill,
          {
            backgroundColor: isDark ? 'rgba(22,25,23,0.92)' : 'rgba(255,255,255,0.94)',
            borderColor: theme.cyan,
          },
        ]}
      >
        <PeelSpinner size={18} accentColor={theme.cyan} />
        <Text style={[styles.scanText, { color: theme.press }]}>{label}</Text>
      </View>
    </Animated.View>
  );
};

/** Subtle Apple-style breathing skeleton placeholder */
export const ShimmerCard: React.FC<{ style?: ViewStyle }> = ({ style }) => {
  const { theme } = useTheme();
  const opacity = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.9, duration: 750, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.45, duration: 750, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, []);

  return (
    <Animated.View
      style={[
        {
          backgroundColor: theme.linerDeep,
          borderRadius: radii.l,
          opacity,
        },
        style,
      ]}
    />
  );
};

const styles = StyleSheet.create({
  spinnerWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  pulseHalo: {
    position: 'absolute',
  },
  ring: {
    borderWidth: 3.5,
  },
  spinnerLabel: {
    ...typography.scale.label,
    fontSize: 13,
  },
  scanBackdrop: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 20,
  },
  scanBeam: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 3,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.95,
    shadowRadius: 14,
    elevation: 8,
  },
  scanPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radii.chip,
    borderWidth: 1.5,
  },
  scanText: {
    ...typography.scale.label,
    fontSize: 13,
  },
});
