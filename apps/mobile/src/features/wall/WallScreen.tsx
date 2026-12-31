/**
 * WallScreen - Sticker-Native Social Feed & Weekly Drops
 * Responsive 1-3 column grid, live Drop countdown, likes, collects, remixes,
 * comments drawer, and Weekly Drop Leaderboard.
 */
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Image,
  Modal,
  TextInput,
  Platform,
  KeyboardAvoidingView,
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
  PrimaryButton,
  Icon,
  resolveImageSource,
} from '../../design-system/components';
import { localDb, WallPost } from '../../data/db/database';

export interface WallScreenProps {
  refreshTrigger?: number;
  onRemixPost: (post: WallPost) => void;
  onCollected: () => void;
  onOpenCapture: () => void;
  onToast: (text: string, tone?: 'default' | 'success' | 'danger') => void;
}

const TIER_LABELS: Record<WallPost['authorTier'], { label: string; color: string }> = {
  foil: { label: 'Foil', color: '#D49400' },
  die_cutter: { label: 'Die-Cutter', color: '#009EE0' },
  cutter: { label: 'Cutter', color: '#EC008C' },
  peeler: { label: 'Peeler', color: '#64748B' },
};

function formatTimeAgo(iso: string): string {
  const diffMin = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (diffMin < 60) return `${diffMin}m`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h`;
  return `${Math.floor(diffHr / 24)}d`;
}

function getDropCountdown(): string {
  const now = new Date();
  const day = now.getUTCDay();
  const daysUntilSat = (6 - day + 7) % 7;
  const target = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + daysUntilSat, 23, 59, 59),
  );
  const diff = Math.max(0, target.getTime() - now.getTime());
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  return `${d}d ${h}h ${m}m left`;
}

export const WallScreen: React.FC<WallScreenProps> = ({
  refreshTrigger,
  onRemixPost,
  onCollected,
  onOpenCapture,
  onToast,
}) => {
  const { theme, isDark } = useTheme();
  const { width, wallColumns, horizontalPadding, maxContentWidth } = useResponsive();

  const [filter, setFilter] = useState<'trending' | 'new' | 'drop'>('trending');
  const [posts, setPosts] = useState<WallPost[]>([]);
  const [leaderboardOpen, setLeaderboardOpen] = useState<boolean>(false);
  const [commentPost, setCommentPost] = useState<WallPost | null>(null);
  const [commentDraft, setCommentDraft] = useState<string>('');
  const [countdown, setCountdown] = useState<string>(getDropCountdown());

  const loadPosts = useCallback(async () => {
    const data = await localDb.getWallPosts(filter);
    setPosts(data);
  }, [filter]);

  useEffect(() => {
    loadPosts();
  }, [loadPosts, refreshTrigger]);

  useEffect(() => {
    const t = setInterval(() => setCountdown(getDropCountdown()), 60000);
    return () => clearInterval(t);
  }, []);

  const handleLike = async (postId: string) => {
    const updated = await localDb.toggleLikePost(postId);
    if (updated) {
      setPosts(prev => prev.map(p => (p.id === postId ? updated : p)));
    }
  };

  const handleCollect = async (postId: string) => {
    const res = await localDb.collectPostToWorkshop(postId);
    if (res) {
      setPosts(prev => prev.map(p => (p.id === postId ? res.post : p)));
      onCollected();
      onToast(`Saved @${res.post.authorHandle}'s sticker to Workshop!`, 'success');
    }
  };

  const handleAddComment = async () => {
    if (!commentPost || !commentDraft.trim()) return;
    const updated = await localDb.addCommentToPost(commentPost.id, commentDraft);
    if (updated) {
      setPosts(prev => prev.map(p => (p.id === updated.id ? updated : p)));
      setCommentPost(updated);
      setCommentDraft('');
      onToast('Comment posted!', 'success');
    }
  };

  const dropRanked = [...posts]
    .filter(p => Boolean(p.dropTag))
    .sort((a, b) => b.collectCount * 2 + b.remixCount * 3 + b.likeCount - (a.collectCount * 2 + a.remixCount * 3 + a.likeCount));

  const effectiveWidth = Math.min(width, maxContentWidth) - horizontalPadding * 2;
  const gap = 16;
  const cardWidth =
    wallColumns === 1
      ? effectiveWidth
      : Math.floor((effectiveWidth - gap * (wallColumns - 1)) / wallColumns);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.liner }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingHorizontal: horizontalPadding,
          maxWidth: maxContentWidth,
          width: '100%',
          alignSelf: 'center',
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Weekly Drop Hero Card */}
      <View
        style={[
          styles.dropHero,
          shadows.md,
          {
            backgroundColor: isDark ? '#1A1F1C' : '#121C24',
            borderColor: isDark ? 'rgba(255, 210, 0, 0.35)' : 'rgba(255, 210, 0, 0.5)',
          },
        ]}
      >
        <View style={styles.dropGlow} pointerEvents="none" />
        <View style={styles.dropTopRow}>
          <View style={[styles.dropBadge, { backgroundColor: theme.yellow }]}>
            <Icon name="trophy" size={12} color={theme.yellowInk} strokeWidth={2.4} />
            <Text style={[styles.dropBadgeText, { color: theme.yellowInk }]}>
              WEEKLY DROP #38
            </Text>
          </View>
          <View style={styles.timerBadge}>
            <Icon name="clock" size={12} color="#E2E8F0" />
            <Text style={styles.timerText}>{countdown}</Text>
          </View>
        </View>

        <Text style={styles.dropTitle}>Chaotic Pets & Unhinged Reactions</Text>
        <Text style={styles.dropSubtitle}>
          Top 50 ranked by collects & remixes. Peel a sticker and enter before Saturday 23:59 UTC.
        </Text>

        <View style={styles.dropActions}>
          <PrimaryButton
            label="Enter Drop"
            icon="plus"
            size="sm"
            onPress={onOpenCapture}
          />
          <Pressable
            onPress={() => setLeaderboardOpen(true)}
            style={styles.leaderboardBtn}
          >
            <Icon name="trophy" size={14} color="#FFD200" />
            <Text style={styles.leaderboardBtnText}>View Rankings</Text>
          </Pressable>
        </View>
      </View>

      {/* Feed Filter Bar */}
      <View style={styles.filterRow}>
        <FilterChip
          label="Trending"
          selected={filter === 'trending'}
          onPress={() => setFilter('trending')}
        />
        <FilterChip
          label="New"
          selected={filter === 'new'}
          onPress={() => setFilter('new')}
        />
        <FilterChip
          label="Drop #38"
          accent="cyan"
          selected={filter === 'drop'}
          onPress={() => setFilter('drop')}
        />
      </View>

      {/* Responsive Feed Grid */}
      <View style={[styles.grid, { gap }]}>
        {posts.map(post => {
          const tier = TIER_LABELS[post.authorTier];
          return (
            <View
              key={post.id}
              style={[
                styles.postCard,
                shadows.sm,
                {
                  width: cardWidth,
                  backgroundColor: theme.surface,
                  borderColor: theme.borderSubtle,
                },
              ]}
            >
              {/* Author Header */}
              <View style={styles.postHeader}>
                <View style={[styles.avatar, { backgroundColor: theme.linerAlt }]}>
                  <Text style={[styles.avatarText, { color: theme.press }]}>
                    {post.authorName.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.authorNameRow}>
                    <Text style={[styles.authorName, { color: theme.press }]} numberOfLines={1}>
                      {post.authorName}
                    </Text>
                    <View
                      style={[
                        styles.tierBadge,
                        { backgroundColor: `${tier.color}1A`, borderColor: `${tier.color}44` },
                      ]}
                    >
                      <Text style={[styles.tierText, { color: tier.color }]}>{tier.label}</Text>
                    </View>
                  </View>
                  <Text style={[styles.handleText, { color: theme.inkTertiary }]}>
                    @{post.authorHandle} · {formatTimeAgo(post.createdAt)}
                  </Text>
                </View>
                {post.dropTag && (
                  <View style={[styles.postDropTag, { backgroundColor: theme.yellowSoft }]}>
                    <Text style={[styles.postDropTagText, { color: isDark ? theme.yellow : '#7C5A00' }]}>
                      {post.dropTag}
                    </Text>
                  </View>
                )}
              </View>

              {/* Sticker Vinyl Stage */}
              <View style={[styles.stickerStage, { borderColor: theme.borderSubtle, backgroundColor: isDark ? '#202422' : '#F2F3F0' }]}>
                <Image
                  source={resolveImageSource(post.imageUri)}
                  style={styles.postImage}
                  resizeMode="cover"
                />
                <View
                  style={[
                    styles.stageTag,
                    {
                      backgroundColor: isDark ? 'rgba(18,21,19,0.85)' : 'rgba(255,255,255,0.88)',
                      borderColor: theme.borderSubtle,
                    },
                  ]}
                >
                  <Text style={[styles.stageTagText, { color: theme.press }]}>
                    {post.vibe} · {post.subjectSubtype}
                  </Text>
                </View>
              </View>

              {/* Caption */}
              <Text style={[styles.caption, { color: theme.press }]} numberOfLines={2}>
                {post.caption}
              </Text>

              {/* Action Row */}
              <View style={[styles.actionsRow, { borderTopColor: theme.borderSubtle }]}>
                <Pressable
                  onPress={() => handleLike(post.id)}
                  style={styles.actionItem}
                >
                  <Icon
                    name={post.likedByMe ? 'heart-filled' : 'heart'}
                    size={17}
                    color={post.likedByMe ? theme.magenta : theme.inkSecondary}
                  />
                  <Text
                    style={[
                      styles.actionCount,
                      { color: post.likedByMe ? theme.magenta : theme.inkSecondary },
                    ]}
                  >
                    {post.likeCount}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => setCommentPost(post)}
                  style={styles.actionItem}
                >
                  <Icon name="message" size={17} color={theme.inkSecondary} />
                  <Text style={[styles.actionCount, { color: theme.inkSecondary }]}>
                    {post.comments.length}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => onRemixPost(post)}
                  style={styles.actionItem}
                >
                  <Icon name="remix" size={17} color={theme.cyan} />
                  <Text style={[styles.actionCount, { color: theme.cyan }]}>
                    {post.remixCount}
                  </Text>
                </Pressable>

                <View style={{ flex: 1 }} />

                <Pressable
                  onPress={() => handleCollect(post.id)}
                  style={[
                    styles.collectBtn,
                    {
                      backgroundColor: post.collectedByMe ? theme.successSoft : theme.linerAlt,
                      borderColor: post.collectedByMe ? theme.success : theme.borderSubtle,
                    },
                  ]}
                >
                  <Icon
                    name={post.collectedByMe ? 'check' : 'bookmark'}
                    size={13}
                    color={post.collectedByMe ? theme.success : theme.press}
                  />
                  <Text
                    style={[
                      styles.collectText,
                      { color: post.collectedByMe ? theme.success : theme.press },
                    ]}
                  >
                    {post.collectedByMe ? 'Saved' : 'Collect'}
                  </Text>
                </Pressable>
              </View>
            </View>
          );
        })}
      </View>

      {/* Leaderboard Modal */}
      <Modal
        visible={leaderboardOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setLeaderboardOpen(false)}
      >
        <Pressable
          style={[styles.modalOverlay, { backgroundColor: theme.overlay }]}
          onPress={() => setLeaderboardOpen(false)}
        >
          <Pressable
            style={[
              styles.modalCard,
              shadows.lg,
              { backgroundColor: theme.surfaceElevated, borderColor: theme.borderSubtle },
            ]}
            onPress={e => e.stopPropagation()}
          >
            <View style={styles.modalHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Icon name="trophy" size={18} color="#D49400" />
                <Text style={[styles.modalTitle, { color: theme.press }]}>
                  Drop #38 Leaderboard
                </Text>
              </View>
              <Pressable
                onPress={() => setLeaderboardOpen(false)}
                style={[styles.closeCircle, { backgroundColor: theme.linerAlt }]}
              >
                <Icon name="close" size={16} color={theme.press} />
              </Pressable>
            </View>

            <ScrollView style={{ maxHeight: 360 }}>
              {dropRanked.map((entry, idx) => {
                const score = entry.collectCount * 2 + entry.remixCount * 3 + entry.likeCount;
                return (
                  <View
                    key={entry.id}
                    style={[styles.rankRow, { borderBottomColor: theme.borderSubtle }]}
                  >
                    <View
                      style={[
                        styles.rankNum,
                        {
                          backgroundColor: idx === 0 ? theme.yellow : theme.linerAlt,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.rankNumText,
                          { color: idx === 0 ? theme.yellowInk : theme.press },
                        ]}
                      >
                        #{idx + 1}
                      </Text>
                    </View>
                    <Image
                      source={resolveImageSource(entry.imageUri)}
                      style={{ width: 44, height: 44, borderRadius: 10 }}
                      resizeMode="cover"
                    />
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.authorName, { color: theme.press }]} numberOfLines={1}>
                        {entry.authorName}
                      </Text>
                      <Text style={[styles.handleText, { color: theme.inkTertiary }]} numberOfLines={1}>
                        {entry.caption}
                      </Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={[styles.scoreVal, { color: theme.press }]}>
                        {score.toLocaleString()}
                      </Text>
                      <Text style={[styles.scoreLabel, { color: theme.inkTertiary }]}>pts</Text>
                    </View>
                  </View>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Comments Drawer Modal */}
      <Modal
        visible={commentPost !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setCommentPost(null)}
      >
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
        <Pressable
          style={[styles.modalOverlay, { backgroundColor: theme.overlay }]}
          onPress={() => setCommentPost(null)}
        >
          <Pressable
            style={[
              styles.modalCard,
              shadows.lg,
              { backgroundColor: theme.surfaceElevated, borderColor: theme.borderSubtle },
            ]}
            onPress={e => e.stopPropagation()}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.press }]}>
                Comments ({commentPost?.comments.length || 0})
              </Text>
              <Pressable
                onPress={() => setCommentPost(null)}
                style={[styles.closeCircle, { backgroundColor: theme.linerAlt }]}
              >
                <Icon name="close" size={16} color={theme.press} />
              </Pressable>
            </View>

            <ScrollView style={{ maxHeight: 280, marginBottom: spacing.m }}>
              {commentPost && commentPost.comments.length === 0 ? (
                <Text style={[styles.emptyComments, { color: theme.inkTertiary }]}>
                  No comments yet. Be the first to react!
                </Text>
              ) : (
                commentPost?.comments.map(c => (
                  <View
                    key={c.id}
                    style={[styles.commentRow, { borderBottomColor: theme.borderSubtle }]}
                  >
                    <Text style={[styles.commentAuthor, { color: theme.press }]}>
                      @{c.authorHandle}
                      <Text style={[styles.commentTime, { color: theme.inkTertiary }]}>
                        {' '}· {formatTimeAgo(c.createdAt)}
                      </Text>
                    </Text>
                    <Text style={[styles.commentBody, { color: theme.inkSecondary }]}>
                      {c.content}
                    </Text>
                  </View>
                ))
              )}
            </ScrollView>

            <View style={styles.commentComposer}>
              <TextInput
                value={commentDraft}
                onChangeText={setCommentDraft}
                placeholder="Add a comment…"
                placeholderTextColor={theme.inkTertiary}
                onSubmitEditing={handleAddComment}
                style={[
                  styles.commentInput,
                  {
                    backgroundColor: theme.linerAlt,
                    borderColor: theme.borderSubtle,
                    color: theme.press,
                  },
                ]}
              />
              <PrimaryButton
                label="Post"
                size="sm"
                onPress={handleAddComment}
                disabled={!commentDraft.trim()}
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
  content: {
    paddingTop: spacing.m,
    paddingBottom: 110,
  },
  dropHero: {
    borderRadius: radii.xl,
    borderWidth: 1,
    padding: spacing.l,
    marginBottom: spacing.l,
    overflow: 'hidden',
    position: 'relative',
  },
  dropGlow: {
    position: 'absolute',
    top: -60,
    right: -40,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(236, 0, 140, 0.22)',
  },
  dropTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.s,
    flexWrap: 'wrap',
    gap: 8,
  },
  dropBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.chip,
  },
  dropBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  timerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.chip,
  },
  timerText: {
    color: '#F1F5F9',
    fontSize: 11.5,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  dropTitle: {
    ...typography.scale.displayM,
    color: '#FFFFFF',
    fontSize: 24,
    marginBottom: 4,
  },
  dropSubtitle: {
    ...typography.scale.bodyS,
    color: 'rgba(241, 245, 249, 0.78)',
    maxWidth: 560,
    marginBottom: spacing.m,
  },
  dropActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    flexWrap: 'wrap',
  },
  leaderboardBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.chip,
    borderWidth: 1,
    borderColor: 'rgba(255, 210, 0, 0.4)',
    backgroundColor: 'rgba(255, 210, 0, 0.1)',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  } as any,
  leaderboardBtnText: {
    color: '#FFD200',
    fontSize: 12.5,
    fontWeight: '600',
  },
  filterRow: {
    flexDirection: 'row',
    marginBottom: spacing.m,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  postCard: {
    borderRadius: radii.xl,
    borderWidth: 1,
    padding: spacing.m,
    justifyContent: 'space-between',
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: spacing.s,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 13,
    fontWeight: '700',
  },
  authorNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  authorName: {
    ...typography.scale.label,
    fontSize: 13.5,
  },
  tierBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: radii.chip,
    borderWidth: 1,
  },
  tierText: {
    fontSize: 9.5,
    fontWeight: '700',
  },
  handleText: {
    fontSize: 11.5,
  },
  postDropTag: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: radii.chip,
  },
  postDropTagText: {
    fontSize: 10,
    fontWeight: '800',
  },
  stickerStage: {
    height: 240,
    borderRadius: radii.xl,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: spacing.s,
  },
  postImage: {
    width: '100%',
    height: '100%',
  },
  stageTag: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: radii.chip,
    borderWidth: 1,
    zIndex: 3,
  },
  stageTagText: {
    fontSize: 10.5,
    fontWeight: '600',
    textTransform: 'lowercase',
  },
  caption: {
    ...typography.scale.bodyS,
    marginBottom: spacing.s,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingTop: spacing.s,
    borderTopWidth: 1,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  } as any,
  actionCount: {
    fontSize: 12.5,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  collectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radii.chip,
    borderWidth: 1,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  } as any,
  collectText: {
    fontSize: 12,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.m,
  },
  modalCard: {
    width: '100%',
    maxWidth: 460,
    borderRadius: radii.xl,
    borderWidth: 1,
    padding: spacing.m,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.m,
  },
  modalTitle: {
    ...typography.scale.title,
  },
  closeCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  } as any,
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  rankNum: {
    width: 32,
    height: 26,
    borderRadius: radii.s,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankNumText: {
    fontSize: 12,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  scoreVal: {
    ...typography.scale.label,
    fontVariant: ['tabular-nums'],
  },
  scoreLabel: {
    fontSize: 10,
  },
  emptyComments: {
    ...typography.scale.bodyS,
    textAlign: 'center',
    paddingVertical: spacing.l,
  },
  commentRow: {
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  commentAuthor: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  commentTime: {
    fontWeight: '400',
    fontSize: 11.5,
  },
  commentBody: {
    ...typography.scale.bodyS,
    marginTop: 2,
  },
  commentComposer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  commentInput: {
    flex: 1,
    height: 40,
    borderRadius: radii.chip,
    borderWidth: 1,
    paddingHorizontal: spacing.m,
    ...typography.scale.bodyS,
  },
});
