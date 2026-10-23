import React from 'react';
import { StyleSheet, Text, View, SafeAreaView, StatusBar, useColorScheme } from 'react-native';
import { colors, typography, spacing } from './design-system/tokens';

export default function App() {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? colors.dark : colors.light;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.liner }]}>
      <StatusBar barStyle={scheme === 'dark' ? 'light-content' : 'dark-content'} />
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.press }]}>Peel</Text>
        <Text style={[styles.subtitle, { color: theme.press }]}>
          Peel anything. Stick it anywhere.
        </Text>
      </View>
      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.linerDeep }]}>
        <View style={[styles.dieLine, { borderColor: theme.cyan }]}>
          <Text style={[styles.badge, { backgroundColor: theme.magenta, color: '#fff' }]}>
            Phase 0 / Phase 1
          </Text>
          <Text style={[styles.body, { color: theme.press }]}>
            On-device cut-out, 3-axis auto-categorisation, and offline Workshop library.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: spacing.screenPhone,
    paddingTop: spacing.l,
    paddingBottom: spacing.m,
  },
  title: {
    ...typography.scale.displayXl,
  },
  subtitle: {
    ...typography.scale.bodyL,
    marginTop: spacing.xs,
    opacity: 0.85,
  },
  card: {
    marginHorizontal: spacing.screenPhone,
    marginTop: spacing.m,
    padding: spacing.m,
    borderRadius: 12,
    borderWidth: 1,
  },
  dieLine: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 8,
    padding: spacing.m,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.s,
    paddingVertical: spacing.xxs,
    borderRadius: 20,
    overflow: 'hidden',
    ...typography.scale.label,
    marginBottom: spacing.xs,
  },
  body: {
    ...typography.scale.body,
    marginTop: spacing.xs,
  },
});
