/**
 * ProfileModal - Maker Identity, Theme Switcher, Stats & Library Backup
 */
import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import {
  useTheme,
  ThemeMode,
  typography,
  spacing,
  radii,
  shadows,
} from '../../design-system/tokens';
import { Icon, PrimaryButton } from '../../design-system/components';
import { localDb, LocalUserSession } from '../../data/db/database';

export interface ProfileModalProps {
  visible: boolean;
  onClose: () => void;
  onDataChanged: () => void;
  onToast: (text: string, tone?: 'default' | 'success' | 'danger') => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  visible,
  onClose,
  onDataChanged,
  onToast,
}) => {
  const { theme, mode, setMode, isDark } = useTheme();
  const [stickerCount, setStickerCount] = useState(0);
  const [packCount, setPackCount] = useState(0);
  const [session, setSession] = useState<LocalUserSession | null>(localDb.getSession());
  const [handleDraft, setHandleDraft] = useState('');
  const [phoneDraft, setPhoneDraft] = useState('');

  useEffect(() => {
    if (!visible) return;
    localDb.getStickerCount().then(setStickerCount);
    localDb.getPacks().then(p => setPackCount(p.length));
    setSession(localDb.getSession());
  }, [visible]);

  const handleSignIn = () => {
    const cleanHandle = (handleDraft.trim().toLowerCase().replace(/[^a-z0-9_.]/g, '') || 'peel.maker').slice(0, 20);
    const digits = phoneDraft.replace(/\D/g, '');
    const masked = digits.length >= 4 ? `•••• ${digits.slice(-4)}` : 'Verified Local';
    const baseName = cleanHandle.split('.')[0] || cleanHandle;
    const next: LocalUserSession = {
      handle: cleanHandle,
      displayName: baseName.charAt(0).toUpperCase() + baseName.slice(1),
      phoneMasked: masked,
      tier: 'cutter',
      signedInAt: new Date().toISOString(),
    };
    localDb.setSession(next);
    setSession(next);
    setHandleDraft('');
    setPhoneDraft('');
    onToast(`Signed in as @${next.handle}`, 'success');
  };

  const handleSignOut = () => {
    localDb.setSession(null);
    setSession(null);
    onToast('Signed out. Workshop remains private offline.');
  };

  const handleExportBackup = () => {
    const json = localDb.exportLibraryJson();
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `peel-library-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      onToast('Exported Workshop JSON backup!', 'success');
    } else {
      onToast(`Backup ready (${Math.round(json.length / 1024)} KB)`, 'success');
    }
  };

  const handleReset = () => {
    localDb.resetToShowcase();
    onDataChanged();
    onToast('Restored showcase stickers & Wall feed!', 'success');
    onClose();
  };

  const themeOptions: Array<{ id: ThemeMode; label: string; icon: 'laptop' | 'sun' | 'moon' }> = [
    { id: 'system', label: 'System', icon: 'laptop' },
    { id: 'light', label: 'Light', icon: 'sun' },
    { id: 'dark', label: 'Dark', icon: 'moon' },
  ];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
      <Pressable
        style={[styles.overlay, { backgroundColor: theme.overlay }]}
        onPress={onClose}
      >
        <Pressable
          style={[
            styles.card,
            shadows.lg,
            { backgroundColor: theme.surfaceElevated, borderColor: theme.borderSubtle },
          ]}
          onPress={e => e.stopPropagation()}
        >
          <View style={styles.header}>
            <Text style={[styles.title, { color: theme.press }]}>Profile & Settings</Text>
            <Pressable
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: theme.linerAlt }]}
            >
              <Icon name="close" size={16} color={theme.press} />
            </Pressable>
          </View>

          {/* Identity Card */}
          <View style={[styles.section, { backgroundColor: theme.linerAlt, borderColor: theme.borderSubtle }]}>
            {session ? (
              <View style={styles.signedInRow}>
                <View style={[styles.avatarLg, { backgroundColor: theme.magenta }]}>
                  <Text style={styles.avatarLgText}>{session.displayName.charAt(0).toUpperCase()}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.userName, { color: theme.press }]}>{session.displayName}</Text>
                  <Text style={[styles.userMeta, { color: theme.inkSecondary }]}>
                    @{session.handle} · {session.phoneMasked}
                  </Text>
                </View>
                <Pressable onPress={handleSignOut}>
                  <Text style={[styles.signOutText, { color: theme.danger }]}>Sign Out</Text>
                </Pressable>
              </View>
            ) : (
              <View style={{ gap: 8 }}>
                <Text style={[styles.subLabel, { color: theme.press }]}>
                  Sign in to post to The Wall
                </Text>
                <Text style={[styles.userMeta, { color: theme.inkSecondary }]}>
                  Your Workshop stays 100% private offline with no account required.
                </Text>
                <TextInput
                  value={handleDraft}
                  onChangeText={setHandleDraft}
                  placeholder="Choose handle (e.g. raj.makes)"
                  placeholderTextColor={theme.inkTertiary}
                  style={[
                    styles.input,
                    { backgroundColor: theme.surface, color: theme.press, borderColor: theme.borderSubtle },
                  ]}
                />
                <TextInput
                  value={phoneDraft}
                  onChangeText={setPhoneDraft}
                  placeholder="Phone (optional for demo OTP)"
                  placeholderTextColor={theme.inkTertiary}
                  keyboardType="phone-pad"
                  style={[
                    styles.input,
                    { backgroundColor: theme.surface, color: theme.press, borderColor: theme.borderSubtle },
                  ]}
                />
                <PrimaryButton label="Continue as Maker" size="sm" onPress={handleSignIn} />
              </View>
            )}
          </View>

          {/* Stats */}
          <View style={styles.statsRow}>
            <View style={[styles.statBox, { backgroundColor: theme.linerAlt }]}>
              <Text style={[styles.statNum, { color: theme.press }]}>{stickerCount}</Text>
              <Text style={[styles.statLabel, { color: theme.inkTertiary }]}>Stickers</Text>
            </View>
            <View style={[styles.statBox, { backgroundColor: theme.linerAlt }]}>
              <Text style={[styles.statNum, { color: theme.press }]}>{packCount}</Text>
              <Text style={[styles.statLabel, { color: theme.inkTertiary }]}>Packs</Text>
            </View>
            <View style={[styles.statBox, { backgroundColor: theme.linerAlt }]}>
              <Text style={[styles.statNum, { color: theme.cyan }]}>
                {session ? 'Cutter' : 'Local'}
              </Text>
              <Text style={[styles.statLabel, { color: theme.inkTertiary }]}>Tier</Text>
            </View>
          </View>

          {/* Appearance */}
          <Text style={[styles.heading, { color: theme.inkSecondary }]}>APPEARANCE</Text>
          <View style={[styles.segmented, { backgroundColor: theme.linerAlt }]}>
            {themeOptions.map(opt => {
              const active = mode === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  onPress={() => setMode(opt.id)}
                  style={[
                    styles.segItem,
                    {
                      backgroundColor: active ? theme.surface : 'transparent',
                      ...(active ? shadows.sm : {}),
                    },
                  ]}
                >
                  <Icon
                    name={opt.icon}
                    size={14}
                    color={active ? (isDark ? theme.press : theme.press) : theme.inkTertiary}
                  />
                  <Text
                    style={[
                      styles.segText,
                      {
                        color: active ? theme.press : theme.inkTertiary,
                        fontWeight: active ? '700' : '500',
                      },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Data Controls */}
          <Text style={[styles.heading, { color: theme.inkSecondary, marginTop: spacing.m }]}>
            DATA & BACKUP
          </Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <PrimaryButton
              label="Export JSON"
              icon="download"
              variant="ghost"
              size="sm"
              onPress={handleExportBackup}
              style={{ flex: 1 }}
            />
            <PrimaryButton
              label="Reset Showcase"
              icon="remix"
              variant="ghost"
              size="sm"
              onPress={handleReset}
              style={{ flex: 1 }}
            />
          </View>

          <Text style={[styles.versionText, { color: theme.inkTertiary }]}>
            Peel v1.0 · On-device ML Studio · Zero cloud uploads by default
          </Text>
        </Pressable>
      </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.m,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    borderRadius: radii.xl,
    borderWidth: 1,
    padding: spacing.m,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.m,
  },
  title: {
    ...typography.scale.title,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  } as any,
  section: {
    borderRadius: radii.l,
    borderWidth: 1,
    padding: spacing.m,
    marginBottom: spacing.m,
  },
  signedInRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarLg: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLgText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  userName: {
    ...typography.scale.label,
    fontSize: 15,
  },
  userMeta: {
    fontSize: 12,
  },
  subLabel: {
    ...typography.scale.label,
    fontSize: 14,
  },
  signOutText: {
    fontSize: 12.5,
    fontWeight: '600',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  } as any,
  input: {
    height: 38,
    borderRadius: radii.m,
    borderWidth: 1,
    paddingHorizontal: spacing.s,
    ...typography.scale.bodyS,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: spacing.m,
  },
  statBox: {
    flex: 1,
    borderRadius: radii.m,
    paddingVertical: 10,
    alignItems: 'center',
  },
  statNum: {
    ...typography.scale.title,
    fontSize: 18,
    fontVariant: ['tabular-nums'],
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '500',
    marginTop: 1,
  },
  heading: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.7,
    marginBottom: 8,
  },
  segmented: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: radii.m,
    gap: 4,
  },
  segItem: {
    flex: 1,
    height: 34,
    borderRadius: radii.s,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  } as any,
  segText: {
    fontSize: 12.5,
  },
  versionText: {
    fontSize: 11,
    textAlign: 'center',
    marginTop: spacing.m,
  },
});
