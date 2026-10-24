/**
 * Peel Mobile Application Shell
 * 3-Tab Architecture: Library · ( + ) Create · The Wall
 * From docs/04-information-architecture.md & docs/05-ui-ux-design-system.md
 */

import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  useColorScheme,
  Modal,
} from 'react-native';
import { colors, typography, spacing, radii } from './design-system/tokens';
import { LibraryScreen } from './features/library/LibraryScreen';
import { CaptureSheet } from './features/capture/CaptureSheet';
import { CutoutScreen } from './features/cutout/CutoutScreen';

export default function App() {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? colors.dark : colors.light;

  const [activeTab, setActiveTab] = useState<'library' | 'wall'>('library');
  const [captureVisible, setCaptureVisible] = useState<boolean>(false);
  const [activeImageUri, setActiveImageUri] = useState<string | null>(null);
  const [activeSource, setActiveSource] = useState<'camera' | 'gallery' | 'screenshot' | 'paste' | null>(null);
  const [refreshCounter, setRefreshCounter] = useState<number>(0);

  const handleSelectImage = (uri: string, src: 'camera' | 'gallery' | 'screenshot' | 'paste') => {
    setActiveImageUri(uri);
    setActiveSource(src);
    setCaptureVisible(false);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.liner }]}>
      <StatusBar barStyle={scheme === 'dark' ? 'light-content' : 'dark-content'} />

      {/* Top Application Header */}
      <View style={[styles.appHeader, { borderBottomColor: theme.linerDeep }]}>
        <View>
          <Text style={[styles.logoText, { color: theme.press }]}>Peel</Text>
          <Text style={[styles.tagline, { color: theme.press }]}>
            {activeTab === 'library' ? 'The Workshop' : 'The Wall'}
          </Text>
        </View>

        <View style={styles.headerRight}>
          <TouchableOpacity
            style={[styles.profileIcon, { backgroundColor: theme.surface, borderColor: theme.linerDeep }]}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="Profile and Settings"
          >
            <Text style={[styles.profileInitial, { color: theme.press }]}>R</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Primary Tab View Body */}
      <View style={styles.contentBody}>
        {activeTab === 'library' ? (
          <LibraryScreen
            onOpenCapture={() => setCaptureVisible(true)}
            refreshTrigger={refreshCounter}
          />
        ) : (
          <View style={styles.wallContainer}>
            {/* Weekly Drop Banner (Lock-lite Preview) */}
            <View
              style={[
                styles.dropBanner,
                { backgroundColor: theme.surface, borderColor: theme.cyan },
              ]}
            >
              <View style={styles.dropHeader}>
                <Text style={[styles.dropBadge, { backgroundColor: theme.yellow, color: '#16232E' }]}>
                  WEEKLY DROP #38
                </Text>
                <Text style={[styles.dropTimer, { color: theme.press }]}>Closes Sat 23:59 UTC</Text>
              </View>
              <Text style={[styles.dropTheme, { color: theme.press }]}>
                "Chaotic Pets & Unhinged Reactions"
              </Text>
              <Text style={[styles.dropSubtext, { color: theme.press }]}>
                Top 50 ranked by collects and remixes. Post your best peel to enter.
              </Text>
            </View>

            <View style={styles.wallEmpty}>
              <Text style={[styles.wallEmptyTitle, { color: theme.press }]}>
                The Wall is quiet.
              </Text>
              <Text style={[styles.wallEmptySubtitle, { color: theme.press }]}>
                Sign in to post, like, and climb the weekly leaderboard.
              </Text>
              <TouchableOpacity
                style={[styles.signInButton, { backgroundColor: theme.press }]}
                activeOpacity={0.8}
              >
                <Text style={styles.signInButtonText}>Sign In with Phone OTP</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>

      {/* Bottom 3-Navigation Bar */}
      <View
        style={[
          styles.bottomNav,
          { backgroundColor: theme.surface, borderTopColor: theme.linerDeep },
        ]}
      >
        {/* Left: Library Tab */}
        <TouchableOpacity
          style={styles.navTab}
          onPress={() => setActiveTab('library')}
          accessible={true}
          accessibilityRole="tab"
          accessibilityState={{ selected: activeTab === 'library' }}
          accessibilityLabel="Workshop Library"
        >
          <Text
            style={[
              styles.navIcon,
              { color: activeTab === 'library' ? theme.press : theme.linerDeep },
            ]}
          >
            ▣
          </Text>
          <Text
            style={[
              styles.navLabel,
              {
                color: activeTab === 'library' ? theme.press : theme.linerDeep,
                fontWeight: activeTab === 'library' ? '700' : '500',
              },
            ]}
          >
            Library
          </Text>
        </TouchableOpacity>

        {/* Center: Raised Peel Create Action Button */}
        <View style={styles.createButtonWrapper}>
          <TouchableOpacity
            style={[styles.createButton, { backgroundColor: theme.magenta }]}
            activeOpacity={0.85}
            onPress={() => setCaptureVisible(true)}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="Peel a sticker"
          >
            <Text style={styles.createIcon}>+</Text>
          </TouchableOpacity>
        </View>

        {/* Right: Wall Tab */}
        <TouchableOpacity
          style={styles.navTab}
          onPress={() => setActiveTab('wall')}
          accessible={true}
          accessibilityRole="tab"
          accessibilityState={{ selected: activeTab === 'wall' }}
          accessibilityLabel="The Wall"
        >
          <Text
            style={[
              styles.navIcon,
              { color: activeTab === 'wall' ? theme.press : theme.linerDeep },
            ]}
          >
            ◈
          </Text>
          <Text
            style={[
              styles.navLabel,
              {
                color: activeTab === 'wall' ? theme.press : theme.linerDeep,
                fontWeight: activeTab === 'wall' ? '700' : '500',
              },
            ]}
          >
            The Wall
          </Text>
        </TouchableOpacity>
      </View>

      {/* Source Capture Sheet Modal */}
      <CaptureSheet
        visible={captureVisible}
        onClose={() => setCaptureVisible(false)}
        onSelectImage={handleSelectImage}
      />

      {/* Cutout Studio Screen Modal */}
      <Modal
        visible={activeSource !== null && activeImageUri !== null}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => {
          setActiveSource(null);
          setActiveImageUri(null);
        }}
      >
        {activeSource && activeImageUri && (
          <CutoutScreen
            imageUri={activeImageUri}
            sourceType={activeSource}
            onDone={() => {
              setActiveSource(null);
              setActiveImageUri(null);
              setRefreshCounter(prev => prev + 1);
            }}
            onCancel={() => {
              setActiveSource(null);
              setActiveImageUri(null);
            }}
          />
        )}
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  appHeader: {
    height: 56,
    paddingHorizontal: spacing.screenPhone,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
  },
  logoText: {
    ...typography.scale.displayM,
    letterSpacing: -0.5,
  },
  tagline: {
    ...typography.scale.micro,
    opacity: 0.65,
    marginTop: -2,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInitial: {
    ...typography.scale.label,
    fontWeight: '700',
  },
  contentBody: {
    flex: 1,
  },
  wallContainer: {
    flex: 1,
    padding: spacing.screenPhone,
  },
  dropBanner: {
    borderRadius: radii.l,
    borderWidth: 1.5,
    padding: spacing.m,
  },
  dropHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  dropBadge: {
    ...typography.scale.micro,
    fontWeight: '800',
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: radii.s,
    overflow: 'hidden',
  },
  dropTimer: {
    ...typography.scale.micro,
    fontVariant: ['tabular-nums'],
    opacity: 0.7,
  },
  dropTheme: {
    ...typography.scale.bodyL,
    fontWeight: '700',
    marginBottom: spacing.xxs,
  },
  dropSubtext: {
    ...typography.scale.bodyS,
    opacity: 0.8,
  },
  wallEmpty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.l,
  },
  wallEmptyTitle: {
    ...typography.scale.displayM,
  },
  wallEmptySubtitle: {
    ...typography.scale.body,
    textAlign: 'center',
    marginTop: spacing.xs,
    opacity: 0.75,
  },
  signInButton: {
    marginTop: spacing.l,
    paddingHorizontal: spacing.l,
    paddingVertical: spacing.s,
    borderRadius: radii.chip,
  },
  signInButtonText: {
    ...typography.scale.label,
    color: '#FFFFFF',
  },
  bottomNav: {
    height: 64,
    flexDirection: 'row',
    borderTopWidth: 1,
    alignItems: 'center',
    paddingHorizontal: spacing.screenPhone,
  },
  navTab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navIcon: {
    fontSize: 20,
    marginBottom: 2,
  },
  navLabel: {
    ...typography.scale.micro,
    fontSize: 10,
  },
  createButtonWrapper: {
    width: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    shadowColor: '#EC008C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  createIcon: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '400',
    marginTop: -2,
  },
});
