/**
 * MatrixPulseBar - Subtle animated Matrix rain / progress shimmer strip
 * & Duolingo-style XP/Streak badge strip.
 */
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { useTheme, radii } from '../tokens';
import { Icon } from './Icon';

export const MatrixSweepLine: React.FC = () => {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(progress, {
        toValue: 1,
        duration: 2400,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, []);

  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [-220, 440],
  });

  return (
    <View style={styles.track} pointerEvents="none">
      <Animated.View
        style={[
          styles.glow,
          { transform: [{ translateX }] },
        ]}
      />
    </View>
  );
};

export const StreakPill: React.FC<{ streak?: number; xp?: number }> = ({
  streak = 7,
  xp = 420,
}) => {
  const { theme, isDark } = useTheme();
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.12, duration: 900, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 900, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, []);

  return (
    <View style={styles.row}>
      <View
        style={[
          styles.pill,
          {
            backgroundColor: isDark ? 'rgba(255, 145, 0, 0.16)' : 'rgba(255, 145, 0, 0.14)',
            borderColor: 'rgba(255, 145, 0, 0.4)',
          },
        ]}
      >
        <Animated.View style={{ transform: [{ scale: pulse }] }}>
          <Icon name="flame" size={14} color="#FF9100" />
        </Animated.View>
        <Text style={[styles.pillText, { color: '#FF9100' }]}>{streak}</Text>
      </View>

      <View
        style={[
          styles.pill,
          {
            backgroundColor: theme.cyanSoft,
            borderColor: `${theme.cyan}55`,
          },
        ]}
      >
        <Icon name="sparkles" size={13} color={theme.cyan} />
        <Text style={[styles.pillText, { color: theme.cyan }]}>{xp} XP</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  track: {
    height: 2,
    width: '100%',
    backgroundColor: 'rgba(0, 217, 126, 0.12)',
    overflow: 'hidden',
  },
  glow: {
    width: 140,
    height: 2,
    backgroundColor: '#00D97E',
    shadowColor: '#00D97E',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: radii.chip,
    borderWidth: 1.5,
  },
  pillText: {
    fontSize: 12,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
});
