/**
 * LibraryScreen - The Workshop (Pinterest-style Masonry + Apple iOS 18 polish)
 */
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Modal,
  Pressable,
  TextInput,
  Image,
  Platform,
  KeyboardAvoidingView,
  Share,
} from 'react-native';
import {
  useTheme,
  useResponsive,
  typography,
  spacing,
  radii,
  shadows,
} from '../../design-system/tokens';
import {
  FilterChip,
  StickerTile,
  PrimaryButton,
  Icon,
  resolveImageSource,
} from '../../design-system/components';
import { localDb, LocalSticker, LocalPack } from '../../data/db/database';
import { VIBES } from '@peelstick/taxonomy';

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'person', label: 'People' },
  { id: 'animal', label: 'Animals' },
  { id: 'object', label: 'Objects' },
  { id: 'text', label: 'Text' },
  { id: 'scene', label: 'Scenes' },
];

export interface LibraryScreenProps {
  onOpenCapture: () => void;
  onEditSticker: (sticker: LocalSticker) => void;
  onPublishedToWall: () => void;
  onToast: (text: string, tone?: 'default' | 'success' | 'danger') => void;
  refreshTrigger?: number;
}

export const LibraryScreen: React.FC<LibraryScreenProps> = ({
  onOpenCapture,
  onEditSticker,
  onPublishedToWall,
  onToast,
  refreshTrigger,
}) => {
  const { theme } = useTheme();
  const { width, isPhone, isTablet, horizontalPadding, maxContentWidth } = useResponsive();

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedVibe, setSelectedVibe] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'newest' | 'subject' | 'vibe'>('newest');

  const [allStickers, setAllStickers] = useState<LocalSticker[]>([]);
  const [stickers, setStickers] = useState<LocalSticker[]>([]);
  const [packs, setPacks] = useState<LocalPack[]>([]);

  const [selectedSticker, setSelectedSticker] = useState<LocalSticker | null>(null);
  const [activePack, setActivePack] = useState<LocalPack | null>(null);
  const [createPackVisible, setCreatePackVisible] = useState<boolean>(false);
  const [newPackName, setNewPackName] = useState<string>('');
  const [postCaption, setPostCaption] = useState<string>('');
  const [enterDrop, setEnterDrop] = useState<boolean>(true);
  const [showPostForm, setShowPostForm] = useState<boolean>(false);

  const loadData = useCallback(async () => {
    const [full, filtered, loadedPacks] = await Promise.all([
      localDb.getAllStickers('all'),
      localDb.getAllStickers(selectedCategory, selectedVibe || undefined, searchQuery, sortBy),
      localDb.getPacks(),
    ]);
    setAllStickers(full);
    setStickers(filtered);
    setPacks(loadedPacks);
  }, [selectedCategory, selectedVibe, searchQuery, sortBy]);

  useEffect(() => {
    loadData();
  }, [loadData, refreshTrigger]);

  // True Pinterest masonry columns (2 on phone, 3 on tablet, 4 on desktop)
  const masonryCols = isPhone ? 2 : isTablet ? 3 : 4;
  const gap = 14;
  const effectiveWidth = Math.min(width, maxContentWidth) - horizontalPadding * 2;
  const colWidth = Math.floor((effectiveWidth - gap * (masonryCols - 1)) / masonryCols);

  const columnsData = useMemo(() => {
    const cols: LocalSticker[][] = Array.from({ length: masonryCols }, () => []);
    stickers.forEach((stk, idx) => {
      cols[idx % masonryCols]!.push(stk);
    });
    return cols;
  }, [stickers, masonryCols]);

  // Varied Pinterest aspect heights per card for editorial feel
  const heightForIndex = (id: string, idx: number) => {
    const seed = id.charCodeAt(id.length - 1) + idx * 3;
    const ratios = [1.05, 1.28, 1.15, 0.96, 1.24, 1.08];
    const ratio = ratios[seed % ratios.length] ?? 1.1;
    return Math.round(colWidth * ratio);
  };

  const countForCategory = (catId: string) =>
    catId === 'all'
      ? allStickers.length
      : allStickers.filter(s => s.classification?.subjectClass === catId).length;

  const handleDownload = async (stk: LocalSticker) => {
    if (Platform.OS === 'web' && typeof document !== 'undefined' && typeof stk.imageUri === 'string') {
      const a = document.createElement('a');
      a.href = stk.imageUri;
      const slug = stk.altText.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32) || 'peel-sticker';
      a.download = `${slug}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      onToast('Downloaded 512×512 sticker!', 'success');
      return;
    }
    try {
      await Share.share({
        message: `Check out my Peel sticker: ${stk.altText}`,
      });
    } catch {
      onToast(`Saved "${stk.altText}" for sharing!`, 'success');
    }
  };

  const handleCopyShare = async (stk: LocalSticker) => {
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(stk.altText);
        onToast('Copied sticker details!', 'success');
        return;
      } catch {
        // fallback below
      }
    }
    try {
      await Share.share({ message: stk.altText });
    } catch {
      onToast('Ready to share!', 'success');
    }
  };

  const handleDelete = async (id: string) => {
    await localDb.deleteSticker(id);
    setSelectedSticker(null);
    loadData();
    onToast('Removed sticker from Workshop.');
  };

  const handleCreatePack = async () => {
    if (!newPackName.trim()) {
      onToast('Give your pack a name first.', 'danger');
      return;
    }
    const trayId = selectedSticker?.id || allStickers[0]?.id || '';
    const pack = await localDb.createPack(newPackName.trim(), trayId, trayId ? [trayId] : []);
    setNewPackName('');
    setCreatePackVisible(false);
    await loadData();
    onToast(`Created pack "${pack.name}"!`, 'success');
  };

  const handleAddToPack = async (pack: LocalPack, sticker: LocalSticker) => {
    try {
      const added = await localDb.addStickerToPack(pack.id, sticker.id);
      await loadData();
      onToast(
        added ? `Added to "${pack.name}"` : `Already in "${pack.name}"`,
        added ? 'success' : 'default',
      );
    } catch (e: any) {
      onToast(e?.message || 'Pack limit reached (30 max)', 'danger');
    }
  };

  const handlePublishToWall = async () => {
    if (!selectedSticker) return;
    await localDb.publishStickerToWall(selectedSticker, postCaption, enterDrop);
    setShowPostForm(false);
    setPostCaption('');
    setSelectedSticker(null);
    onToast(
      enterDrop ? 'Posted to The Wall & entered Drop #38!' : 'Posted to The Wall!',
      'success',
    );
    onPublishedToWall();
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.liner }]}
      contentContainerStyle={[
        styles.scrollContent,
        {
          paddingHorizontal: horizontalPadding,
          maxWidth: maxContentWidth,
          width: '100%',
          alignSelf: 'center',
        },
      ]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {/* Search + Sort Toolbar */}
      <View style={styles.toolbar}>
        <View
          style={[
            styles.searchBox,
            shadows.sm,
            { backgroundColor: theme.surface, borderColor: theme.borderSubtle },
          ]}
        >
          <Icon name="search" size={17} color={theme.inkTertiary} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search stickers, vibes, moods…"
            placeholderTextColor={theme.inkTertiary}
            style={[styles.searchInput, { color: theme.press }]}
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
              <Icon name="close" size={16} color={theme.inkTertiary} />
            </Pressable>
          )}
        </View>

        <View style={styles.sortSegment}>
          {(['newest', 'subject', 'vibe'] as const).map(opt => (
            <Pressable
              key={opt}
              onPress={() => setSortBy(opt)}
              style={[
                styles.sortBtn,
                {
                  backgroundColor: sortBy === opt ? theme.surface : 'transparent',
                  ...(sortBy === opt ? shadows.sm : {}),
                },
              ]}
            >
              <Text
                style={[
                  styles.sortBtnText,
                  {
                    color: sortBy === opt ? theme.press : theme.inkTertiary,
                    fontWeight: sortBy === opt ? '700' : '500',
                  },
                ]}
              >
                {opt.charAt(0).toUpperCase() + opt.slice(1)}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Sticker Packs Carousel */}
      <View style={styles.sectionHeader}>
        <View style={styles.sectionTitleRow}>
          <Icon name="pack" size={17} color={theme.cyan} />
          <Text style={[styles.sectionTitle, { color: theme.press }]}>Sticker Packs</Text>
          <Text style={[styles.sectionCount, { color: theme.inkTertiary }]}>{packs.length}</Text>
        </View>
        <Pressable
          onPress={() => setCreatePackVisible(true)}
          style={[
            styles.newPackBtn,
            { backgroundColor: theme.magentaSoft, borderColor: `${theme.magenta}33` },
          ]}
        >
          <Icon name="plus" size={14} color={theme.magenta} />
          <Text style={[styles.newPackText, { color: theme.magenta }]}>New Pack</Text>
        </Pressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.packsRail}
      >
        {packs.map(pack => {
          const previewStickers = pack.stickerIds
            .slice(0, 3)
            .map(id => allStickers.find(s => s.id === id))
            .filter((s): s is LocalSticker => Boolean(s));

          return (
            <Pressable
              key={pack.id}
              onPress={() => setActivePack(pack)}
              style={({ pressed }: any) => [
                styles.packCard,
                shadows.sm,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.borderSubtle,
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                },
              ]}
            >
              <View style={styles.packThumbs}>
                {previewStickers.length > 0 ? (
                  previewStickers.map((s, idx) => (
                    <View
                      key={s.id}
                      style={[
                        styles.packThumbCircle,
                        {
                          backgroundColor: theme.linerAlt,
                          borderColor: theme.surface,
                          marginLeft: idx === 0 ? 0 : -14,
                          zIndex: 3 - idx,
                        },
                      ]}
                    >
                      {s.imageUri && (
                        <Image
                          source={resolveImageSource(s.imageUri)}
                          style={{ width: '100%', height: '100%' }}
                          resizeMode="cover"
                        />
                      )}
                    </View>
                  ))
                ) : (
                  <View
                    style={[
                      styles.packThumbCircle,
                      { backgroundColor: theme.linerAlt, borderColor: theme.surface },
                    ]}
                  >
                    <Icon name="pack" size={16} color={theme.inkTertiary} />
                  </View>
                )}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.packName, { color: theme.press }]} numberOfLines={1}>
                  {pack.name}
                </Text>
                <Text style={[styles.packMeta, { color: theme.inkTertiary }]}>
                  {pack.itemCount} / 30 stickers
                </Text>
              </View>
              <Icon name="chevron-right" size={16} color={theme.inkTertiary} />
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Filter Pills */}
      <View style={[styles.sectionHeader, { marginTop: spacing.l }]}>
        <View style={styles.sectionTitleRow}>
          <Icon name="grid" size={17} color={theme.press} />
          <Text style={[styles.sectionTitle, { color: theme.press }]}>Workshop</Text>
          <Text style={[styles.sectionCount, { color: theme.inkTertiary }]}>{stickers.length}</Text>
        </View>
        <View style={[styles.offlinePill, { backgroundColor: theme.successSoft }]}>
          <View style={[styles.liveDot, { backgroundColor: theme.success }]} />
          <Text style={[styles.offlineText, { color: theme.success }]}>On-device</Text>
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
        {CATEGORIES.map(cat => (
          <FilterChip
            key={cat.id}
            label={cat.label}
            count={countForCategory(cat.id)}
            selected={selectedCategory === cat.id}
            onPress={() => setSelectedCategory(cat.id)}
          />
        ))}
      </ScrollView>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.m }}>
        <FilterChip
          label="All vibes"
          size="sm"
          accent="cyan"
          selected={selectedVibe === null}
          onPress={() => setSelectedVibe(null)}
        />
        {VIBES.slice(0, 8).map(vibe => (
          <FilterChip
            key={vibe}
            label={vibe.charAt(0).toUpperCase() + vibe.slice(1)}
            size="sm"
            accent="magenta"
            selected={selectedVibe === vibe}
            onPress={() => setSelectedVibe(selectedVibe === vibe ? null : vibe)}
          />
        ))}
      </ScrollView>

      {/* Pinterest Masonry Grid */}
      {stickers.length === 0 ? (
        <View
          style={[
            styles.emptyCard,
            { backgroundColor: theme.surface, borderColor: theme.borderSubtle },
          ]}
        >
          <View style={[styles.emptyIconCircle, { backgroundColor: theme.magentaSoft }]}>
            <Icon name="sparkles" size={28} color={theme.magenta} />
          </View>
          <Text style={[styles.emptyTitle, { color: theme.press }]}>
            {selectedCategory === 'all' && !searchQuery
              ? 'Nothing peeled yet.'
              : 'No matching stickers.'}
          </Text>
          <Text style={[styles.emptySubtitle, { color: theme.inkSecondary }]}>
            {selectedCategory === 'all' && !searchQuery
              ? 'Pick a photo or tap + to peel your first glossy die-cut sticker.'
              : 'Clear your filters to see your full Workshop collection.'}
          </Text>
          <PrimaryButton
            label={selectedCategory === 'all' && !searchQuery ? 'Peel a Sticker' : 'Clear Filters'}
            icon={selectedCategory === 'all' && !searchQuery ? 'plus' : 'close'}
            onPress={() => {
              if (selectedCategory === 'all' && !searchQuery) {
                onOpenCapture();
              } else {
                setSelectedCategory('all');
                setSelectedVibe(null);
                setSearchQuery('');
              }
            }}
            style={{ marginTop: spacing.m }}
          />
        </View>
      ) : (
        <View style={[styles.masonryRow, { gap }]}>
          {columnsData.map((col, colIdx) => (
            <View key={colIdx} style={{ width: colWidth, gap }}>
              {col.map((item, idx) => (
                <StickerTile
                  key={item.id}
                  sticker={item}
                  width={colWidth}
                  height={heightForIndex(item.id, idx + colIdx)}
                  onPress={stk => {
                    setShowPostForm(false);
                    setPostCaption(stk.altText);
                    setSelectedSticker(stk);
                  }}
                />
              ))}
            </View>
          ))}
        </View>
      )}

      {/* Sticker Detail Modal */}
      <Modal
        visible={selectedSticker !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedSticker(null)}
      >
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <Pressable
            style={[styles.modalOverlay, { backgroundColor: theme.overlay }]}
            onPress={() => setSelectedSticker(null)}
          >
            <Pressable
              style={[
                styles.detailCard,
                shadows.lg,
                { backgroundColor: theme.surfaceElevated, borderColor: theme.borderSubtle },
              ]}
              onPress={e => e.stopPropagation()}
            >
              <View style={styles.detailHeader}>
                <Text style={[styles.detailTitle, { color: theme.press }]} numberOfLines={1}>
                  {selectedSticker?.altText}
                </Text>
                <Pressable
                  onPress={() => setSelectedSticker(null)}
                  style={[styles.closeCircle, { backgroundColor: theme.linerAlt }]}
                >
                  <Icon name="close" size={18} color={theme.press} />
                </Pressable>
              </View>

              {selectedSticker && (
                <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                  <View style={[styles.detailPreview, { borderColor: theme.borderSubtle }]}>
                    {selectedSticker.imageUri && (
                      <Image
                        source={resolveImageSource(selectedSticker.imageUri)}
                        style={{ width: '100%', height: '100%' }}
                        resizeMode="cover"
                      />
                    )}
                  </View>

                  <View style={styles.metaPills}>
                    {selectedSticker.classification && (
                      <>
                        <View style={[styles.metaPill, { backgroundColor: theme.linerAlt }]}>
                          <Text style={[styles.metaPillText, { color: theme.press }]}>
                            {selectedSticker.classification.subjectClass} ·{' '}
                            {selectedSticker.classification.subjectSubtype}
                          </Text>
                        </View>
                        {selectedSticker.classification.vibe && (
                          <View style={[styles.metaPill, { backgroundColor: theme.magentaSoft }]}>
                            <Text style={[styles.metaPillText, { color: theme.magenta }]}>
                              {selectedSticker.classification.vibe}
                            </Text>
                          </View>
                        )}
                        {selectedSticker.classification.intent && (
                          <View style={[styles.metaPill, { backgroundColor: theme.cyanSoft }]}>
                            <Text style={[styles.metaPillText, { color: theme.cyan }]}>
                              {selectedSticker.classification.intent}
                            </Text>
                          </View>
                        )}
                      </>
                    )}
                  </View>

                  {showPostForm ? (
                    <View
                      style={[
                        styles.postForm,
                        { backgroundColor: theme.linerAlt, borderColor: theme.borderSubtle },
                      ]}
                    >
                      <Text style={[styles.smallSectionLabel, { color: theme.inkSecondary }]}>
                        POST TO THE WALL
                      </Text>
                      <TextInput
                        value={postCaption}
                        onChangeText={setPostCaption}
                        placeholder="Write a punchy caption…"
                        placeholderTextColor={theme.inkTertiary}
                        maxLength={140}
                        style={[
                          styles.formInput,
                          {
                            backgroundColor: theme.surface,
                            color: theme.press,
                            borderColor: theme.borderSubtle,
                          },
                        ]}
                      />
                      <Pressable onPress={() => setEnterDrop(!enterDrop)} style={styles.dropToggle}>
                        <View
                          style={[
                            styles.checkbox,
                            {
                              backgroundColor: enterDrop ? theme.yellow : 'transparent',
                              borderColor: enterDrop ? theme.yellow : theme.borderStrong,
                            },
                          ]}
                        >
                          {enterDrop && <Icon name="check" size={13} color={theme.yellowInk} />}
                        </View>
                        <Text style={[styles.dropToggleText, { color: theme.press }]}>
                          Enter Weekly Drop #38
                        </Text>
                      </Pressable>
                      <View style={styles.formBtnRow}>
                        <PrimaryButton
                          label="Cancel"
                          variant="ghost"
                          size="sm"
                          onPress={() => setShowPostForm(false)}
                          style={{ flex: 1 }}
                        />
                        <PrimaryButton
                          label="Publish Now"
                          icon="send"
                          size="sm"
                          onPress={handlePublishToWall}
                          style={{ flex: 1.4 }}
                        />
                      </View>
                    </View>
                  ) : (
                    <View style={styles.actionStack}>
                      <PrimaryButton
                        label="Post to The Wall"
                        icon="wall"
                        onPress={() => setShowPostForm(true)}
                      />
                      <View style={styles.actionGrid}>
                        <PrimaryButton
                          label="Share / Save"
                          icon="download"
                          variant="secondary"
                          size="sm"
                          onPress={() => handleDownload(selectedSticker)}
                          style={{ flex: 1 }}
                        />
                        <PrimaryButton
                          label="Edit / Remix"
                          icon="wand"
                          variant="ghost"
                          size="sm"
                          onPress={() => {
                            const stk = selectedSticker;
                            setSelectedSticker(null);
                            onEditSticker(stk);
                          }}
                          style={{ flex: 1 }}
                        />
                      </View>

                      {packs.length > 0 && (
                        <View style={{ marginTop: 4 }}>
                          <Text style={[styles.smallSectionLabel, { color: theme.inkTertiary, marginBottom: 6 }]}>
                            ADD TO PACK
                          </Text>
                          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                            {packs.map(p => (
                              <Pressable
                                key={p.id}
                                onPress={() => handleAddToPack(p, selectedSticker)}
                                style={[
                                  styles.addPackPill,
                                  {
                                    backgroundColor: p.stickerIds.includes(selectedSticker.id)
                                      ? theme.cyanSoft
                                      : theme.linerAlt,
                                    borderColor: p.stickerIds.includes(selectedSticker.id)
                                      ? theme.cyan
                                      : theme.borderSubtle,
                                  },
                                ]}
                              >
                                <Icon
                                  name={p.stickerIds.includes(selectedSticker.id) ? 'check' : 'plus'}
                                  size={13}
                                  color={p.stickerIds.includes(selectedSticker.id) ? theme.cyan : theme.press}
                                />
                                <Text style={[styles.addPackPillText, { color: theme.press }]}>
                                  {p.name}
                                </Text>
                              </Pressable>
                            ))}
                          </ScrollView>
                        </View>
                      )}

                      <View style={styles.bottomUtilityRow}>
                        <Pressable
                          onPress={() => handleCopyShare(selectedSticker)}
                          style={styles.utilityLink}
                        >
                          <Icon name="copy" size={15} color={theme.inkSecondary} />
                          <Text style={[styles.utilityLinkText, { color: theme.inkSecondary }]}>
                            Share Info
                          </Text>
                        </Pressable>
                        <Pressable
                          onPress={() => handleDelete(selectedSticker.id)}
                          style={styles.utilityLink}
                        >
                          <Icon name="trash" size={15} color={theme.danger} />
                          <Text style={[styles.utilityLinkText, { color: theme.danger }]}>
                            Delete
                          </Text>
                        </Pressable>
                      </View>
                    </View>
                  )}
                </ScrollView>
              )}
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>

      {/* Pack Detail Modal */}
      <Modal
        visible={activePack !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setActivePack(null)}
      >
        <Pressable
          style={[styles.modalOverlay, { backgroundColor: theme.overlay }]}
          onPress={() => setActivePack(null)}
        >
          <Pressable
            style={[
              styles.detailCard,
              shadows.lg,
              { backgroundColor: theme.surfaceElevated, borderColor: theme.borderSubtle },
            ]}
            onPress={e => e.stopPropagation()}
          >
            <View style={styles.detailHeader}>
              <View>
                <Text style={[styles.detailTitle, { color: theme.press }]}>
                  {activePack?.name}
                </Text>
                <Text style={[styles.packMeta, { color: theme.inkTertiary }]}>
                  {activePack?.itemCount || 0} / 30 stickers · WhatsApp Ready
                </Text>
              </View>
              <Pressable
                onPress={() => setActivePack(null)}
                style={[styles.closeCircle, { backgroundColor: theme.linerAlt }]}
              >
                <Icon name="close" size={18} color={theme.press} />
              </Pressable>
            </View>

            <ScrollView style={{ maxHeight: 320 }}>
              <View style={styles.packModalGrid}>
                {activePack?.stickerIds.map(id => {
                  const s = allStickers.find(item => item.id === id);
                  if (!s) return null;
                  return (
                    <View
                      key={id}
                      style={[
                        styles.packModalTile,
                        { backgroundColor: theme.linerAlt, borderColor: theme.borderSubtle },
                      ]}
                    >
                      {s.imageUri && (
                        <Image
                          source={resolveImageSource(s.imageUri)}
                          style={{ width: '100%', height: '100%', borderRadius: radii.m }}
                          resizeMode="cover"
                        />
                      )}
                      <Pressable
                        onPress={async () => {
                          await localDb.removeStickerFromPack(activePack.id, id);
                          await loadData();
                          const updated =
                            (await localDb.getPacks()).find(p => p.id === activePack.id) || null;
                          setActivePack(updated);
                        }}
                        style={[styles.removeBadge, { backgroundColor: theme.danger }]}
                      >
                        <Icon name="close" size={11} color="#FFFFFF" />
                      </Pressable>
                    </View>
                  );
                })}
              </View>
            </ScrollView>

            <View style={{ flexDirection: 'row', gap: 8, marginTop: spacing.m }}>
              <PrimaryButton
                label="Delete Pack"
                variant="danger"
                size="sm"
                onPress={async () => {
                  if (!activePack) return;
                  await localDb.deletePack(activePack.id);
                  setActivePack(null);
                  loadData();
                  onToast('Pack deleted.');
                }}
                style={{ flex: 1 }}
              />
              <PrimaryButton
                label="Export Pack"
                icon="share"
                size="sm"
                onPress={() => {
                  onToast(`Pack "${activePack?.name}" ready for WhatsApp!`, 'success');
                  setActivePack(null);
                }}
                style={{ flex: 1.4 }}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Create Pack Modal */}
      <Modal
        visible={createPackVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCreatePackVisible(false)}
      >
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <Pressable
            style={[styles.modalOverlay, { backgroundColor: theme.overlay }]}
            onPress={() => setCreatePackVisible(false)}
          >
            <Pressable
              style={[
                styles.detailCard,
                shadows.lg,
                { backgroundColor: theme.surfaceElevated, borderColor: theme.borderSubtle, maxWidth: 400 },
              ]}
              onPress={e => e.stopPropagation()}
            >
              <Text style={[styles.detailTitle, { color: theme.press, marginBottom: 4 }]}>
                Create Sticker Pack
              </Text>
              <Text style={[styles.packMeta, { color: theme.inkSecondary, marginBottom: spacing.m }]}>
                Bundle up to 30 stickers for one-tap WhatsApp & Telegram export.
              </Text>
              <TextInput
                value={newPackName}
                onChangeText={setNewPackName}
                placeholder="e.g. Weekend Memes"
                placeholderTextColor={theme.inkTertiary}
                maxLength={30}
                style={[
                  styles.formInput,
                  {
                    backgroundColor: theme.linerAlt,
                    color: theme.press,
                    borderColor: theme.borderSubtle,
                  },
                ]}
              />
              <View style={styles.formBtnRow}>
                <PrimaryButton
                  label="Cancel"
                  variant="ghost"
                  size="sm"
                  onPress={() => setCreatePackVisible(false)}
                  style={{ flex: 1 }}
                />
                <PrimaryButton
                  label="Create Pack"
                  icon="plus"
                  size="sm"
                  onPress={handleCreatePack}
                  style={{ flex: 1.3 }}
                />
              </View>
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: {
    paddingTop: spacing.s,
    paddingBottom: 120,
  },
  toolbar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.s,
    marginBottom: spacing.m,
  },
  searchBox: {
    flex: 1,
    minWidth: 210,
    height: 44,
    borderRadius: radii.chip,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.m,
    gap: spacing.xs,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    ...typography.scale.bodyS,
  },
  sortSegment: {
    flexDirection: 'row',
    backgroundColor: 'rgba(125,135,130,0.14)',
    borderRadius: radii.chip,
    padding: 3,
  },
  sortBtn: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: radii.chip,
  },
  sortBtnText: { fontSize: 12 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.s,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    ...typography.scale.title,
    fontSize: 17.5,
  },
  sectionCount: {
    ...typography.scale.label,
    fontVariant: ['tabular-nums'],
  },
  newPackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.chip,
    borderWidth: 1,
  },
  newPackText: { fontSize: 12.5, fontWeight: '700' },
  packsRail: { paddingBottom: 4 },
  packCard: {
    width: 246,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    borderRadius: radii.xl,
    borderWidth: 1,
    marginRight: spacing.s,
  },
  packThumbs: { flexDirection: 'row', alignItems: 'center' },
  packThumbCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  packName: { ...typography.scale.label, fontSize: 14 },
  packMeta: { fontSize: 11.5, marginTop: 1 },
  offlinePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.chip,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3 },
  offlineText: { fontSize: 11, fontWeight: '700' },
  masonryRow: { flexDirection: 'row', alignItems: 'flex-start' },
  emptyCard: {
    borderRadius: radii.xl,
    borderWidth: 1,
    padding: spacing.xl,
    alignItems: 'center',
    marginTop: spacing.m,
  },
  emptyIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.m,
  },
  emptyTitle: { ...typography.scale.displayM, textAlign: 'center' },
  emptySubtitle: {
    ...typography.scale.bodyS,
    textAlign: 'center',
    maxWidth: 340,
    marginTop: spacing.xs,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.m,
  },
  detailCard: {
    width: '100%',
    maxWidth: 440,
    maxHeight: '88%',
    borderRadius: radii.xxl,
    borderWidth: 1,
    padding: spacing.m,
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: spacing.s,
  },
  detailTitle: { ...typography.scale.title, flex: 1 },
  closeCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailPreview: {
    height: 240,
    borderRadius: radii.xl,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: spacing.m,
  },
  metaPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: spacing.s,
  },
  metaPill: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: radii.chip },
  metaPillText: { fontSize: 11.5, fontWeight: '600' },
  actionStack: { gap: spacing.xs },
  actionGrid: { flexDirection: 'row', gap: spacing.xs },
  smallSectionLabel: { fontSize: 10.5, fontWeight: '700', letterSpacing: 0.7 },
  addPackPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: radii.chip,
    borderWidth: 1,
    marginRight: 6,
  },
  addPackPillText: { fontSize: 12, fontWeight: '600' },
  bottomUtilityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.s,
    paddingTop: spacing.s,
  },
  utilityLink: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 4 },
  utilityLinkText: { fontSize: 12.5, fontWeight: '600' },
  postForm: { borderRadius: radii.l, borderWidth: 1, padding: spacing.s, gap: spacing.s },
  formInput: {
    height: 44,
    borderRadius: radii.m,
    borderWidth: 1,
    paddingHorizontal: spacing.s,
    ...typography.scale.bodyS,
  },
  dropToggle: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dropToggleText: { fontSize: 13, fontWeight: '500' },
  formBtnRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  packModalGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingVertical: 4 },
  packModalTile: {
    width: 82,
    height: 82,
    borderRadius: radii.m,
    borderWidth: 1,
    position: 'relative',
  },
  removeBadge: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
