/**
 * CaptureSheet - Source Selection Sheet
 * Supports Drag-and-Drop (Web), Paste from Clipboard, Camera, Gallery, and instant local samples.
 */
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  Image,
  Platform,
} from 'react-native';
import {
  useTheme,
  typography,
  spacing,
  radii,
  shadows,
} from '../../design-system/tokens';
import { Icon, resolveImageSource } from '../../design-system/components';
import { pickImageFromGallery, captureImageFromCamera } from '../../lib/imagePicker';
import { STICKER_ART } from '../../data/seedStickers';

export interface CaptureSheetProps {
  visible: boolean;
  onClose: () => void;
  onSelectImage: (
    uri: string | number,
    source: 'camera' | 'gallery' | 'screenshot' | 'paste',
  ) => void;
  onToast?: (text: string, tone?: 'default' | 'success' | 'danger') => void;
}

const SAMPLES = [
  { label: 'Happy Dog', uri: STICKER_ART.goldenDog, source: 'screenshot' as const },
  { label: 'Chaotic Cat', uri: STICKER_ART.chaoticCat, source: 'screenshot' as const },
  { label: 'Espresso Fuel', uri: STICKER_ART.coffee, source: 'paste' as const },
  { label: 'REAL. Stamp', uri: STICKER_ART.noCapText, source: 'paste' as const },
];

export const CaptureSheet: React.FC<CaptureSheetProps> = ({
  visible,
  onClose,
  onSelectImage,
  onToast,
}) => {
  const { theme } = useTheme();
  const [dragging, setDragging] = useState(false);

  const handlePickGallery = async () => {
    try {
      const uri = await pickImageFromGallery();
      if (uri) {
        onClose();
        onSelectImage(uri, 'gallery');
      }
    } catch (e) {
      console.warn('Image picker error:', e);
    }
  };

  const handleLaunchCamera = async () => {
    try {
      const uri = await captureImageFromCamera();
      if (uri) {
        onClose();
        onSelectImage(uri, 'camera');
        return;
      }
      handlePickGallery();
    } catch {
      handlePickGallery();
    }
  };

  const handlePasteClipboard = async () => {
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard?.read) {
      try {
        const items = await navigator.clipboard.read();
        for (const item of items) {
          const imageType = item.types.find(t => t.startsWith('image/'));
          if (imageType) {
            const blob = await item.getType(imageType);
            const reader = new FileReader();
            reader.onload = e => {
              const dataUrl = e.target?.result as string;
              if (dataUrl) {
                onClose();
                onSelectImage(dataUrl, 'paste');
              }
            };
            reader.readAsDataURL(blob);
            return;
          }
        }
        onToast?.('No image found on clipboard — copy an image first.', 'default');
      } catch {
        onToast?.('Clipboard access blocked — choose a file or drag & drop.', 'default');
      }
    } else {
      onToast?.('Copy an image and try again, or choose from gallery.', 'default');
    }
  };

  const handleDropFile = (file: File) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = e => {
      const dataUrl = e.target?.result as string;
      if (dataUrl) {
        setDragging(false);
        onClose();
        onSelectImage(dataUrl, 'gallery');
      }
    };
    reader.readAsDataURL(file);
  };

  const webDropProps: any =
    Platform.OS === 'web'
      ? {
          onDragOver: (e: any) => {
            e.preventDefault();
            setDragging(true);
          },
          onDragLeave: () => setDragging(false),
          onDrop: (e: any) => {
            e.preventDefault();
            setDragging(false);
            const file = e.dataTransfer?.files?.[0];
            if (file) handleDropFile(file);
          },
        }
      : {};

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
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
            <View>
              <Text style={[styles.title, { color: theme.press }]}>Peel a Sticker</Text>
              <Text style={[styles.subtitle, { color: theme.inkSecondary }]}>
                Runs on-device. Nothing leaves your browser or phone.
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: theme.linerAlt }]}
            >
              <Icon name="close" size={16} color={theme.press} />
            </Pressable>
          </View>

          {/* Drag & Drop / Upload Hero Zone */}
          <Pressable
            onPress={handlePickGallery}
            {...webDropProps}
            style={[
              styles.dropZone,
              {
                backgroundColor: dragging ? theme.cyanSoft : theme.linerAlt,
                borderColor: dragging ? theme.cyan : theme.borderStrong,
              },
            ]}
          >
            <View style={[styles.uploadCircle, { backgroundColor: theme.magentaSoft }]}>
              <Icon name="upload" size={22} color={theme.magenta} strokeWidth={2.2} />
            </View>
            <Text style={[styles.dropTitle, { color: theme.press }]}>
              {dragging ? 'Drop image to peel!' : 'Choose or drop an image'}
            </Text>
            <Text style={[styles.dropSub, { color: theme.inkTertiary }]}>
              PNG, JPG, WebP, or HEIC · Instant transparent cut-out
            </Text>
          </Pressable>

          {/* Quick Source Pills */}
          <View style={styles.quickRow}>
            <Pressable
              onPress={handleLaunchCamera}
              style={({ hovered }: any) => [
                styles.quickBtn,
                {
                  backgroundColor: hovered ? theme.linerAlt : theme.surface,
                  borderColor: theme.borderSubtle,
                },
              ]}
            >
              <Icon name="camera" size={17} color={theme.press} />
              <Text style={[styles.quickBtnText, { color: theme.press }]}>Camera</Text>
            </Pressable>

            <Pressable
              onPress={handlePasteClipboard}
              style={({ hovered }: any) => [
                styles.quickBtn,
                {
                  backgroundColor: hovered ? theme.linerAlt : theme.surface,
                  borderColor: theme.borderSubtle,
                },
              ]}
            >
              <Icon name="clipboard" size={17} color={theme.cyan} />
              <Text style={[styles.quickBtnText, { color: theme.press }]}>Paste Clipboard</Text>
            </Pressable>
          </View>

          {/* Instant Samples */}
          <Text style={[styles.samplesLabel, { color: theme.inkTertiary }]}>
            OR TRY AN INSTANT SAMPLE
          </Text>
          <View style={styles.samplesGrid}>
            {SAMPLES.map(s => (
              <Pressable
                key={s.label}
                onPress={() => {
                  onClose();
                  onSelectImage(s.uri, s.source);
                }}
                style={({ hovered, pressed }: any) => [
                  styles.sampleTile,
                  {
                    backgroundColor: theme.linerAlt,
                    borderColor: hovered ? theme.cyan : theme.borderSubtle,
                    transform: [{ scale: pressed ? 0.96 : 1 }],
                  },
                ]}
              >
                <Image
                  source={resolveImageSource(s.uri)}
                  style={{ width: 58, height: 58, borderRadius: 12 }}
                  resizeMode="cover"
                />
                <Text style={[styles.sampleName, { color: theme.press }]} numberOfLines={1}>
                  {s.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Pressable>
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
    maxWidth: 460,
    borderRadius: radii.xl,
    borderWidth: 1,
    padding: spacing.l,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: spacing.m,
    gap: 12,
  },
  title: {
    ...typography.scale.displayM,
    fontSize: 22,
  },
  subtitle: {
    ...typography.scale.bodyS,
    marginTop: 2,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  } as any,
  dropZone: {
    borderRadius: radii.l,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    paddingVertical: spacing.l,
    paddingHorizontal: spacing.m,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.s,
    ...(Platform.OS === 'web' ? { cursor: 'pointer', transition: 'all 140ms ease' } : {}),
  } as any,
  uploadCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.s,
  },
  dropTitle: {
    ...typography.scale.label,
    fontSize: 15,
  },
  dropSub: {
    fontSize: 12,
    marginTop: 3,
    textAlign: 'center',
  },
  quickRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginBottom: spacing.l,
  },
  quickBtn: {
    flex: 1,
    height: 44,
    borderRadius: radii.m,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  } as any,
  quickBtnText: {
    ...typography.scale.label,
  },
  samplesLabel: {
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.7,
    marginBottom: spacing.xs,
  },
  samplesGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  sampleTile: {
    flex: 1,
    borderRadius: radii.m,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 4,
    alignItems: 'center',
    gap: 6,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  } as any,
  sampleName: {
    fontSize: 10.5,
    fontWeight: '600',
  },
});
