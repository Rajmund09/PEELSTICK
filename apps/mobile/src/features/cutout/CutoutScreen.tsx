/**
 * CutoutScreen - Interactive Refine & Style Studio
 * Non-destructive brush refinement, borders, captions (US-03, US-04)
 * From docs/03-feature-spec.md & docs/05-ui-ux-design-system.md
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  useColorScheme,
  Alert,
} from 'react-native';
import { colors, typography, spacing, radii } from '../../design-system/tokens';
import { StickerPreview, PrimaryButton } from '../../design-system/components';
import { localDb } from '../../data/db/database';

export interface CutoutScreenProps {
  sourceType: 'camera' | 'gallery' | 'screenshot' | 'paste';
  onDone: () => void;
  onCancel: () => void;
}

export const CutoutScreen: React.FC<CutoutScreenProps> = ({
  sourceType,
  onDone,
  onCancel,
}) => {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? colors.dark : colors.light;

  const [activeBrush, setActiveBrush] = useState<'keep' | 'remove'>('keep');
  const [brushSize, setBrushSize] = useState<number>(24);
  const [undoCount, setUndoCount] = useState<number>(0);
  const [activeBorder, setActiveBorder] = useState<'none' | 'white' | 'cyan' | 'shadow'>('white');
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const handleBrushStroke = () => {
    if (undoCount < 20) {
      setUndoCount(prev => prev + 1);
    }
  };

  const handleUndo = () => {
    if (undoCount > 0) {
      setUndoCount(prev => prev - 1);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    // Simulate on-device WebP encode, classification, and local storage write
    setTimeout(async () => {
      const newSticker = {
        id: `stk_${Date.now()}`,
        filePath: 'mock://stickers/new_peel.webp',
        thumbPath: 'mock://thumbs/new_peel.webp',
        width: 512,
        height: 512,
        isAnimated: false,
        altText: `Peeled subject from ${sourceType}`,
        sourceType,
        createdAt: new Date().toISOString(),
        classification: {
          subjectClass: 'object' as const,
          subjectSubtype: 'object-other',
          subjectConfidence: 0.91,
          vibe: 'happy' as const,
          intent: 'reaction' as const,
          modelVersion: 'efficientnet_lite_v1.0',
          userCorrected: false,
        },
      };

      await localDb.saveSticker(newSticker);
      setIsSaving(false);
      Alert.alert('Peeled!', 'Sticker saved to your private Workshop Library.');
      onDone();
    }, 600);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.liner }]}>
      {/* Top Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onCancel} style={styles.headerButton}>
          <Text style={[styles.headerButtonText, { color: theme.press }]}>Cancel</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.press }]}>Refine & Style</Text>
        <TouchableOpacity
          onPress={handleUndo}
          disabled={undoCount === 0}
          style={[styles.headerButton, { opacity: undoCount > 0 ? 1 : 0.4 }]}
        >
          <Text style={[styles.headerButtonText, { color: theme.press }]}>Undo ({undoCount})</Text>
        </TouchableOpacity>
      </View>

      {/* Main Cut-Out Preview Canvas */}
      <View style={styles.canvasContainer}>
        <TouchableOpacity activeOpacity={0.95} onPress={handleBrushStroke}>
          <StickerPreview
            size={300}
            showDieLine={true}
            dieLineDashed={activeBorder === 'cyan'}
            altText="Subject cut-out preview with transparent alpha mask"
          >
            <View style={styles.previewInner}>
              <Text style={[styles.previewBadge, { backgroundColor: theme.cyan, color: '#FFFFFF' }]}>
                DIE-LINE READY
              </Text>
              <Text style={[styles.previewSubtext, { color: theme.press }]}>
                Tap canvas to simulate brush refine
              </Text>
            </View>
          </StickerPreview>
        </TouchableOpacity>
      </View>

      {/* Brush Selector Controls */}
      <View style={[styles.controlBar, { backgroundColor: theme.surface, borderColor: theme.linerDeep }]}>
        <View style={styles.brushRow}>
          <TouchableOpacity
            style={[
              styles.brushButton,
              {
                backgroundColor: activeBrush === 'keep' ? theme.press : 'transparent',
                borderColor: theme.linerDeep,
              },
            ]}
            onPress={() => setActiveBrush('keep')}
          >
            <Text
              style={[
                styles.brushButtonText,
                { color: activeBrush === 'keep' ? '#FFFFFF' : theme.press },
              ]}
            >
              Keep Brush
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.brushButton,
              {
                backgroundColor: activeBrush === 'remove' ? theme.press : 'transparent',
                borderColor: theme.linerDeep,
              },
            ]}
            onPress={() => setActiveBrush('remove')}
          >
            <Text
              style={[
                styles.brushButtonText,
                { color: activeBrush === 'remove' ? '#FFFFFF' : theme.press },
              ]}
            >
              Remove Brush
            </Text>
          </TouchableOpacity>
        </View>

        {/* Brush Size Selector */}
        <View style={styles.sizeRow}>
          <Text style={[styles.sizeLabel, { color: theme.press }]}>Brush Size ({brushSize}px):</Text>
          <View style={styles.sizePills}>
            {[12, 24, 48].map(sz => (
              <TouchableOpacity
                key={sz}
                style={[
                  styles.sizePill,
                  {
                    backgroundColor: brushSize === sz ? theme.press : theme.liner,
                    borderColor: theme.linerDeep,
                  },
                ]}
                onPress={() => setBrushSize(sz)}
              >
                <Text
                  style={[
                    styles.sizePillText,
                    { color: brushSize === sz ? '#FFFFFF' : theme.press },
                  ]}
                >
                  {sz === 12 ? 'Fine' : sz === 24 ? 'Medium' : 'Thick'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Border Style Pills */}
        <View style={styles.borderRow}>
          {(['none', 'white', 'cyan', 'shadow'] as const).map(b => (
            <TouchableOpacity
              key={b}
              style={[
                styles.borderChip,
                {
                  backgroundColor: activeBorder === b ? theme.press : theme.liner,
                  borderColor: theme.linerDeep,
                },
              ]}
              onPress={() => setActiveBorder(b)}
            >
              <Text
                style={[
                  styles.borderChipText,
                  { color: activeBorder === b ? '#FFFFFF' : theme.press },
                ]}
              >
                {b.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Save & Finish Action */}
        <PrimaryButton
          label={isSaving ? 'Peeling...' : 'Save to Library'}
          onPress={handleSave}
          loading={isSaving}
          style={styles.saveButton}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.screenPhone,
  },
  headerTitle: {
    ...typography.scale.bodyL,
    fontWeight: '700',
  },
  headerButton: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.s,
  },
  headerButtonText: {
    ...typography.scale.label,
  },
  canvasContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewInner: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.m,
  },
  previewBadge: {
    ...typography.scale.micro,
    fontWeight: '700',
    paddingHorizontal: spacing.s,
    paddingVertical: 3,
    borderRadius: radii.s,
    overflow: 'hidden',
    marginBottom: spacing.xs,
  },
  previewSubtext: {
    ...typography.scale.micro,
    opacity: 0.7,
  },
  controlBar: {
    padding: spacing.m,
    borderTopWidth: 1,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
  },
  brushRow: {
    flexDirection: 'row',
    gap: spacing.s,
    marginBottom: spacing.m,
  },
  brushButton: {
    flex: 1,
    height: 40,
    borderRadius: radii.chip,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brushButtonText: {
    ...typography.scale.label,
  },
  sizeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.m,
  },
  sizeLabel: {
    ...typography.scale.micro,
    fontWeight: '600',
  },
  sizePills: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  sizePill: {
    paddingHorizontal: spacing.s,
    paddingVertical: spacing.xxs,
    borderRadius: radii.s,
    borderWidth: 1,
  },
  sizePillText: {
    ...typography.scale.micro,
    fontSize: 10,
    fontWeight: '600',
  },
  borderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.m,
  },
  borderChip: {
    paddingHorizontal: spacing.s,
    paddingVertical: spacing.xxs,
    borderRadius: radii.s,
    borderWidth: 1,
  },
  borderChipText: {
    ...typography.scale.micro,
    fontSize: 10,
    fontWeight: '600',
  },
  saveButton: {
    width: '100%',
  },
});
