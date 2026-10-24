/**
 * LibraryScreen - The Workshop
 * Default tab for private offline sticker creation and smart library
 * From docs/04-information-architecture.md & docs/03-feature-spec.md
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  Modal,
  TouchableOpacity,
  Alert,
  useColorScheme,
  useWindowDimensions,
} from 'react-native';
import { colors, typography, spacing, radii } from '../../design-system/tokens';
import { FilterChip, StickerTile, PrimaryButton } from '../../design-system/components';
import { localDb, LocalSticker } from '../../data/db/database';
import { VIBES } from '@peelstick/taxonomy';

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'person', label: 'People' },
  { id: 'animal', label: 'Animals' },
  { id: 'object', label: 'Objects' },
  { id: 'text', label: 'Text' },
  { id: 'unsorted', label: 'Unsorted' },
];

export interface LibraryScreenProps {
  onOpenCapture: () => void;
  refreshTrigger?: number;
}

export const LibraryScreen: React.FC<LibraryScreenProps> = ({ onOpenCapture, refreshTrigger }) => {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? colors.dark : colors.light;
  const { width } = useWindowDimensions();

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedVibe, setSelectedVibe] = useState<string | null>(null);
  const [stickers, setStickers] = useState<LocalSticker[]>([]);
  const [selectedSticker, setSelectedSticker] = useState<LocalSticker | null>(null);

  // Compute 3-column grid width
  const tileSize = Math.floor((width - spacing.screenPhone * 2 - spacing.xxs * 4) / 3);

  const loadStickers = async () => {
    const data = await localDb.getAllStickers(
      selectedCategory,
      selectedVibe || undefined,
    );
    setStickers(data);
  };

  useEffect(() => {
    loadStickers();
  }, [selectedCategory, selectedVibe, refreshTrigger]);

  const handleShare = (targetApp: string) => {
    Alert.alert('Shared', `Sent sticker to ${targetApp}!`);
    setSelectedSticker(null);
  };

  const handleDelete = async (id: string) => {
    await localDb.deleteSticker(id);
    setSelectedSticker(null);
    loadStickers();
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.liner }]}>
      {/* Category Filter Rail */}
      <View style={styles.filterRailContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRail}
        >
          {CATEGORIES.map(cat => (
            <FilterChip
              key={cat.id}
              label={cat.label}
              selected={selectedCategory === cat.id}
              onPress={() => setSelectedCategory(cat.id)}
            />
          ))}
        </ScrollView>
      </View>

      {/* Vibe Chips Sub-Rail */}
      <View style={styles.vibeRailContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.vibeRail}
        >
          <FilterChip
            label="All Vibes"
            selected={selectedVibe === null}
            onPress={() => setSelectedVibe(null)}
          />
          {VIBES.slice(0, 6).map(vibe => (
            <FilterChip
              key={vibe}
              label={vibe.charAt(0).toUpperCase() + vibe.slice(1)}
              selected={selectedVibe === vibe}
              onPress={() => setSelectedVibe(selectedVibe === vibe ? null : vibe)}
            />
          ))}
        </ScrollView>
      </View>

      {/* Library Grid or Empty State */}
      {stickers.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyTitle, { color: theme.press }]}>
            {selectedCategory === 'all'
              ? 'Nothing peeled yet.'
              : `No ${selectedCategory} in here yet.`}
          </Text>
          <Text style={[styles.emptySubtitle, { color: theme.press }]}>
            {selectedCategory === 'all'
              ? 'Point the camera at anything to make your first sticker.'
              : 'Try picking a different filter or tap + to peel a new one.'}
          </Text>
          {selectedCategory === 'all' ? (
            <PrimaryButton
              label="Open Camera"
              onPress={onOpenCapture}
              style={styles.emptyAction}
            />
          ) : (
            <PrimaryButton
              label="Clear Filter"
              onPress={() => {
                setSelectedCategory('all');
                setSelectedVibe(null);
              }}
              style={styles.emptyAction}
            />
          )}
        </View>
      ) : (
        <FlatList
          data={stickers}
          keyExtractor={item => item.id}
          numColumns={3}
          contentContainerStyle={styles.gridContent}
          renderItem={({ item }) => (
            <StickerTile
              sticker={item}
              size={tileSize}
              onPress={stk => setSelectedSticker(stk)}
              onLongPress={stk => setSelectedSticker(stk)}
            />
          )}
        />
      )}

      {/* Action Sheet Modal */}
      <Modal
        visible={selectedSticker !== null}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setSelectedSticker(null)}
      >
        <TouchableOpacity
          style={[styles.modalOverlay, { backgroundColor: theme.overlay }]}
          activeOpacity={1}
          onPress={() => setSelectedSticker(null)}
        >
          <View
            style={[styles.sheetContainer, { backgroundColor: theme.surface }]}
            onStartShouldSetResponder={() => true}
          >
            <View style={[styles.sheetHandle, { backgroundColor: theme.linerDeep }]} />
            <Text style={[styles.sheetTitle, { color: theme.press }]}>
              {selectedSticker?.altText}
            </Text>

            <View style={styles.sheetActionRow}>
              <PrimaryButton
                label="Send to WhatsApp"
                onPress={() => handleShare('WhatsApp')}
                style={styles.sheetButton}
              />
              <PrimaryButton
                label="Share to Other..."
                onPress={() => handleShare('Share Sheet')}
                style={[styles.sheetButton, { backgroundColor: theme.press, marginTop: spacing.xs }]}
              />
              <TouchableOpacity
                onPress={() => selectedSticker && handleDelete(selectedSticker.id)}
                style={styles.deleteButton}
              >
                <Text style={styles.deleteText}>Delete from Library</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  filterRailContainer: {
    paddingTop: spacing.s,
    paddingBottom: spacing.xxs,
  },
  filterRail: {
    paddingHorizontal: spacing.screenPhone,
  },
  vibeRailContainer: {
    paddingBottom: spacing.s,
  },
  vibeRail: {
    paddingHorizontal: spacing.screenPhone,
  },
  gridContent: {
    paddingHorizontal: spacing.screenPhone,
    paddingBottom: 80,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  emptyTitle: {
    ...typography.scale.displayM,
    textAlign: 'center',
  },
  emptySubtitle: {
    ...typography.scale.body,
    textAlign: 'center',
    marginTop: spacing.xs,
    opacity: 0.75,
  },
  emptyAction: {
    marginTop: spacing.l,
    minWidth: 160,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    padding: spacing.m,
    paddingBottom: spacing.xxl,
  },
  sheetHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: spacing.m,
  },
  sheetTitle: {
    ...typography.scale.bodyL,
    fontWeight: '600',
    marginBottom: spacing.l,
  },
  sheetActionRow: {
    gap: spacing.xs,
  },
  sheetButton: {
    width: '100%',
  },
  deleteButton: {
    paddingVertical: spacing.s,
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  deleteText: {
    ...typography.scale.label,
    color: '#D32F2F',
  },
});
