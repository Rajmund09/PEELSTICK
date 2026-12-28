/**
 * Peel Application Shell
 * Adaptive Apple-grade navigation:
 *  - Desktop: frosted top bar with inline pill switcher + "+ Peel Sticker" CTA
 *  - Mobile/Tablet: frosted header + floating bottom tab dock with raised magenta "+"
 */
import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  StatusBar,
  Pressable,
  Modal,
  Platform,
} from 'react-native';
import {
  ThemeProvider,
  useTheme,
  useResponsive,
  typography,
  spacing,
  radii,
  shadows,
  glassStyle,
} from './design-system/tokens';
import { Icon, PrimaryButton, Toast, ToastMessage, ToastTone } from './design-system/components';
import { LibraryScreen } from './features/library/LibraryScreen';
import { WallScreen } from './features/wall/WallScreen';
import { CaptureSheet } from './features/capture/CaptureSheet';
import { CutoutScreen } from './features/cutout/CutoutScreen';
import { ProfileModal } from './features/profile/ProfileModal';
import type { LocalSticker, WallPost } from './data/db/database';

interface StudioTarget {
  imageUri: string;
  sourceType: 'camera' | 'gallery' | 'screenshot' | 'paste' | 'remix' | 'collect';
  initialCaption?: string;
  remixedFrom?: { postId: string; authorHandle: string };
}

function PeelShell() {
  const { theme, isDark, mode, setMode } = useTheme();
  const { isDesktop, horizontalPadding, maxContentWidth } = useResponsive();

  const [activeTab, setActiveTab] = useState<'library' | 'wall'>('library');
  const [captureVisible, setCaptureVisible] = useState<boolean>(false);
  const [profileVisible, setProfileVisible] = useState<boolean>(false);
  const [studioTarget, setStudioTarget] = useState<StudioTarget | null>(null);
  const [refreshCounter, setRefreshCounter] = useState<number>(0);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((text: string, tone: ToastTone = 'default') => {
    setToast({ id: Date.now() + Math.random(), text, tone });
  }, []);

  const handleSelectImage = (
    uri: string,
    src: 'camera' | 'gallery' | 'screenshot' | 'paste',
  ) => {
    setCaptureVisible(false);
    setStudioTarget({ imageUri: uri, sourceType: src });
  };

  const handleEditSticker = (sticker: LocalSticker) => {
    if (!sticker.imageUri) return;
    setStudioTarget({
      imageUri: sticker.imageUri,
      sourceType: 'remix',
      initialCaption: '',
      remixedFrom: sticker.remixedFrom,
    });
  };

  const handleRemixPost = (post: WallPost) => {
    setStudioTarget({
      imageUri: post.imageUri,
      sourceType: 'remix',
      initialCaption: '',
      remixedFrom: { postId: post.id, authorHandle: post.authorHandle },
    });
  };

  const cycleTheme = () => {
    setMode(mode === 'light' ? 'dark' : mode === 'dark' ? 'system' : 'light');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.liner }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      {/* Frosted Top Navigation Header */}
      <View
        style={[
          styles.headerOuter,
          glassStyle,
          {
            backgroundColor: theme.surfaceGlass,
            borderBottomColor: theme.borderSubtle,
          },
        ]}
      >
        <View
          style={[
            styles.headerInner,
            {
              paddingHorizontal: horizontalPadding,
              maxWidth: maxContentWidth,
            },
          ]}
        >
          {/* Brand Mark */}
          <Pressable onPress={() => setActiveTab('library')} style={styles.brand}>
            <View style={[styles.logoBadge, { backgroundColor: theme.magenta }]}>
              <View style={styles.logoPeelCorner} />
            </View>
            <View>
              <Text style={[styles.logoText, { color: theme.press }]}>Peel</Text>
              <Text style={[styles.tagline, { color: theme.inkTertiary }]}>
                {activeTab === 'library' ? 'The Workshop' : 'The Wall'}
              </Text>
            </View>
          </Pressable>

          {/* Desktop Center Segmented Switcher */}
          {isDesktop && (
            <View style={[styles.desktopSwitcher, { backgroundColor: theme.linerAlt }]}>
              <Pressable
                onPress={() => setActiveTab('library')}
                style={[
                  styles.switchItem,
                  {
                    backgroundColor: activeTab === 'library' ? theme.surface : 'transparent',
                    ...(activeTab === 'library' ? shadows.sm : {}),
                  },
                ]}
              >
                <Icon
                  name="grid"
                  size={15}
                  color={activeTab === 'library' ? theme.press : theme.inkTertiary}
                />
                <Text
                  style={[
                    styles.switchText,
                    {
                      color: activeTab === 'library' ? theme.press : theme.inkTertiary,
                      fontWeight: activeTab === 'library' ? '700' : '500',
                    },
                  ]}
                >
                  Workshop
                </Text>
              </Pressable>

              <Pressable
                onPress={() => setActiveTab('wall')}
                style={[
                  styles.switchItem,
                  {
                    backgroundColor: activeTab === 'wall' ? theme.surface : 'transparent',
                    ...(activeTab === 'wall' ? shadows.sm : {}),
                  },
                ]}
              >
                <Icon
                  name="wall"
                  size={15}
                  color={activeTab === 'wall' ? theme.press : theme.inkTertiary}
                />
                <Text
                  style={[
                    styles.switchText,
                    {
                      color: activeTab === 'wall' ? theme.press : theme.inkTertiary,
                      fontWeight: activeTab === 'wall' ? '700' : '500',
                    },
                  ]}
                >
                  The Wall
                </Text>
              </Pressable>
            </View>
          )}

          {/* Right Header Controls */}
          <View style={styles.headerRight}>
            {isDesktop && (
              <PrimaryButton
                label="Peel Sticker"
                icon="plus"
                size="sm"
                onPress={() => setCaptureVisible(true)}
              />
            )}
            <Pressable
              onPress={cycleTheme}
              accessibilityLabel="Switch appearance theme"
              style={[
                styles.headerIconBtn,
                { backgroundColor: theme.linerAlt, borderColor: theme.borderSubtle },
              ]}
            >
              <Icon
                name={mode === 'dark' ? 'moon' : mode === 'light' ? 'sun' : 'laptop'}
                size={16}
                color={theme.press}
              />
            </Pressable>
            <Pressable
              onPress={() => setProfileVisible(true)}
              accessibilityLabel="Profile and Settings"
              style={[
                styles.profileBtn,
                { backgroundColor: theme.press, borderColor: theme.borderSubtle },
              ]}
            >
              <Text style={[styles.profileInitial, { color: isDark ? theme.liner : '#FFFFFF' }]}>
                R
              </Text>
            </Pressable>
          </View>
        </View>
      </View>

      {/* Main Content */}
      <View style={styles.contentBody}>
        {activeTab === 'library' ? (
          <LibraryScreen
            onOpenCapture={() => setCaptureVisible(true)}
            onEditSticker={handleEditSticker}
            onPublishedToWall={() => {
              setRefreshCounter(prev => prev + 1);
              setActiveTab('wall');
            }}
            onToast={showToast}
            refreshTrigger={refreshCounter}
          />
        ) : (
          <WallScreen
            refreshTrigger={refreshCounter}
            onRemixPost={handleRemixPost}
            onCollected={() => setRefreshCounter(prev => prev + 1)}
            onOpenCapture={() => setCaptureVisible(true)}
            onToast={showToast}
          />
        )}
      </View>

      {/* Mobile & Tablet Floating Bottom Dock */}
      {!isDesktop && (
        <View style={styles.dockWrapper} pointerEvents="box-none">
          <View
            style={[
              styles.dock,
              glassStyle,
              shadows.lg,
              {
                backgroundColor: isDark ? 'rgba(26, 29, 27, 0.88)' : 'rgba(255, 255, 255, 0.9)',
                borderColor: theme.borderStrong,
              },
            ]}
          >
            <Pressable
              onPress={() => setActiveTab('library')}
              style={styles.dockTab}
              accessibilityRole="tab"
              accessibilityState={{ selected: activeTab === 'library' }}
            >
              <Icon
                name="grid"
                size={20}
                color={activeTab === 'library' ? theme.press : theme.inkTertiary}
                strokeWidth={activeTab === 'library' ? 2.3 : 1.8}
              />
              <Text
                style={[
                  styles.dockLabel,
                  {
                    color: activeTab === 'library' ? theme.press : theme.inkTertiary,
                    fontWeight: activeTab === 'library' ? '700' : '500',
                  },
                ]}
              >
                Workshop
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setCaptureVisible(true)}
              style={({ pressed }: any) => [
                styles.dockCreate,
                shadows.magentaGlow,
                {
                  backgroundColor: theme.magenta,
                  transform: [{ scale: pressed ? 0.92 : 1 }],
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Peel a sticker"
            >
              <Icon name="plus" size={24} color="#FFFFFF" strokeWidth={2.5} />
            </Pressable>

            <Pressable
              onPress={() => setActiveTab('wall')}
              style={styles.dockTab}
              accessibilityRole="tab"
              accessibilityState={{ selected: activeTab === 'wall' }}
            >
              <Icon
                name="wall"
                size={20}
                color={activeTab === 'wall' ? theme.press : theme.inkTertiary}
                strokeWidth={activeTab === 'wall' ? 2.3 : 1.8}
              />
              <Text
                style={[
                  styles.dockLabel,
                  {
                    color: activeTab === 'wall' ? theme.press : theme.inkTertiary,
                    fontWeight: activeTab === 'wall' ? '700' : '500',
                  },
                ]}
              >
                The Wall
              </Text>
            </Pressable>
          </View>
        </View>
      )}

      {/* Capture Sheet */}
      <CaptureSheet
        visible={captureVisible}
        onClose={() => setCaptureVisible(false)}
        onSelectImage={handleSelectImage}
        onToast={showToast}
      />

      {/* Profile & Settings Modal */}
      <ProfileModal
        visible={profileVisible}
        onClose={() => setProfileVisible(false)}
        onDataChanged={() => setRefreshCounter(prev => prev + 1)}
        onToast={showToast}
      />

      {/* Cutout Studio Modal */}
      <Modal
        visible={studioTarget !== null}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setStudioTarget(null)}
      >
        {studioTarget && (
          <CutoutScreen
            imageUri={studioTarget.imageUri}
            sourceType={studioTarget.sourceType}
            initialCaption={studioTarget.initialCaption}
            remixedFrom={studioTarget.remixedFrom}
            onDone={() => {
              setStudioTarget(null);
              setRefreshCounter(prev => prev + 1);
              setActiveTab('library');
            }}
            onCancel={() => setStudioTarget(null)}
            onToast={showToast}
          />
        )}
      </Modal>

      {/* Global Toast */}
      <Toast message={toast} onHide={() => setToast(null)} />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <PeelShell />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerOuter: {
    borderBottomWidth: 1,
    zIndex: 50,
  },
  headerInner: {
    height: 64,
    width: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.m,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  } as any,
  logoBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    position: 'relative',
    overflow: 'hidden',
  },
  logoPeelCorner: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 12,
    height: 12,
    backgroundColor: '#FFD200',
    borderTopLeftRadius: 6,
  },
  logoText: {
    ...typography.scale.displayM,
    fontSize: 21,
    lineHeight: 22,
    letterSpacing: -0.6,
  },
  tagline: {
    fontSize: 11,
    fontWeight: '500',
  },
  desktopSwitcher: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: radii.chip,
    gap: 4,
  },
  switchItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: radii.chip,
    ...(Platform.OS === 'web' ? { cursor: 'pointer', transition: 'all 140ms ease' } : {}),
  } as any,
  switchText: {
    fontSize: 13.5,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  } as any,
  profileBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  } as any,
  profileInitial: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  contentBody: {
    flex: 1,
  },
  dockWrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: Platform.OS === 'ios' ? 24 : 16,
    alignItems: 'center',
    zIndex: 60,
  },
  dock: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 62,
    width: '90%',
    maxWidth: 340,
    borderRadius: radii.chip,
    borderWidth: 1,
    paddingHorizontal: 20,
  },
  dockTab: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    minWidth: 68,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  } as any,
  dockLabel: {
    fontSize: 10.5,
  },
  dockCreate: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -22,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  } as any,
});
