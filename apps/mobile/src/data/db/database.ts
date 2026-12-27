/**
 * Peel Local Database & Social Cache Store
 * Offline-first localStorage/SQLite abstraction for Workshop, Packs, Wall & Drops.
 */
import { CREATE_TABLES_SQL } from './schema';
import { STICKER_ART } from '../seedStickers';
import type { SubjectClass, Vibe, Intent } from '@peelstick/taxonomy';

export interface LocalSticker {
  id: string;
  filePath: string;
  thumbPath: string;
  imageUri?: string | number;
  width: number;
  height: number;
  isAnimated: boolean;
  altText: string;
  sourceType: 'camera' | 'gallery' | 'screenshot' | 'paste' | 'remix' | 'collect';
  createdAt: string;
  remixedFrom?: {
    postId: string;
    authorHandle: string;
  };
  classification?: {
    subjectClass: SubjectClass;
    subjectSubtype: string;
    subjectConfidence: number;
    vibe: Vibe | null;
    intent: Intent | null;
    modelVersion: string;
    userCorrected: boolean;
  };
}

export interface LocalPack {
  id: string;
  name: string;
  trayStickerId: string;
  stickerIds: string[];
  itemCount: number;
  createdAt: string;
}

export interface WallComment {
  id: string;
  authorHandle: string;
  content: string;
  createdAt: string;
}

export interface WallPost {
  id: string;
  authorHandle: string;
  authorName: string;
  authorTier: 'peeler' | 'cutter' | 'die_cutter' | 'foil';
  caption: string;
  imageUri: string | number;
  subjectClass: SubjectClass;
  subjectSubtype: string;
  vibe: Vibe;
  dropTag?: string;
  likeCount: number;
  collectCount: number;
  remixCount: number;
  likedByMe: boolean;
  collectedByMe: boolean;
  comments: WallComment[];
  createdAt: string;
}

export interface LocalUserSession {
  handle: string;
  displayName: string;
  phoneMasked: string;
  tier: 'peeler' | 'cutter' | 'die_cutter' | 'foil';
  signedInAt: string;
}

const STORAGE_STICKERS_KEY = 'peel_local_stickers_v3';
const STORAGE_PACKS_KEY = 'peel_local_packs_v3';
const STORAGE_WALL_KEY = 'peel_wall_posts_v3';
const STORAGE_SESSION_KEY = 'peel_session_v1';

class LocalDatabaseStore {
  private stickers: Map<string, LocalSticker> = new Map();
  private packs: Map<string, LocalPack> = new Map();
  private wallPosts: Map<string, WallPost> = new Map();
  private session: LocalUserSession | null = null;

  constructor() {
    this.loadFromStorage();
  }

  private getStorage(): any {
    try {
      if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis) {
        return (globalThis as any).localStorage;
      }
    } catch {
      // Ignore if localStorage unavailable
    }
    return null;
  }

  private loadFromStorage() {
    const storage = this.getStorage();
    if (storage) {
      try {
        const savedStickers = storage.getItem(STORAGE_STICKERS_KEY);
        if (savedStickers) {
          const list: LocalSticker[] = JSON.parse(savedStickers);
          list.forEach(stk => this.stickers.set(stk.id, stk));
        }

        const savedPacks = storage.getItem(STORAGE_PACKS_KEY);
        if (savedPacks) {
          const packsList: LocalPack[] = JSON.parse(savedPacks);
          packsList.forEach(p => {
            this.packs.set(p.id, { ...p, stickerIds: p.stickerIds || [] });
          });
        }

        const savedWall = storage.getItem(STORAGE_WALL_KEY);
        if (savedWall) {
          const wallList: WallPost[] = JSON.parse(savedWall);
          wallList.forEach(w => this.wallPosts.set(w.id, w));
        }

        const savedSession = storage.getItem(STORAGE_SESSION_KEY);
        if (savedSession) {
          this.session = JSON.parse(savedSession);
        }
      } catch (e) {
        console.warn('Failed to load local storage:', e);
      }
    }

    if (this.stickers.size === 0) {
      this.seedDefaults();
    }
    if (this.wallPosts.size === 0) {
      this.seedWallPosts();
    }
  }

  private syncToStorage() {
    const storage = this.getStorage();
    if (!storage) return;
    try {
      storage.setItem(STORAGE_STICKERS_KEY, JSON.stringify(Array.from(this.stickers.values())));
      storage.setItem(STORAGE_PACKS_KEY, JSON.stringify(Array.from(this.packs.values())));
      storage.setItem(STORAGE_WALL_KEY, JSON.stringify(Array.from(this.wallPosts.values())));
      if (this.session) {
        storage.setItem(STORAGE_SESSION_KEY, JSON.stringify(this.session));
      } else {
        storage.removeItem(STORAGE_SESSION_KEY);
      }
    } catch (e) {
      console.warn('Failed to sync to local storage:', e);
    }
  }

  private seedDefaults() {
    const now = Date.now();
    const samples: LocalSticker[] = [
      {
        id: 'stk_01',
        filePath: 'stickers/golden_retriever.webp',
        thumbPath: 'thumbs/golden_retriever.webp',
        imageUri: STICKER_ART.goldenDog,
        width: 512,
        height: 512,
        isAnimated: false,
        altText: 'Happy golden retriever smiling',
        sourceType: 'camera',
        createdAt: new Date(now - 3600000).toISOString(),
        classification: {
          subjectClass: 'animal',
          subjectSubtype: 'dog',
          subjectConfidence: 0.96,
          vibe: 'happy',
          intent: 'reaction',
          modelVersion: 'efficientnet_lite_v1.0',
          userCorrected: false,
        },
      },
      {
        id: 'stk_02',
        filePath: 'stickers/chaotic_cat.webp',
        thumbPath: 'thumbs/chaotic_cat.webp',
        imageUri: STICKER_ART.chaoticCat,
        width: 512,
        height: 512,
        isAnimated: false,
        altText: 'Wide-eyed chaotic ginger cat',
        sourceType: 'camera',
        createdAt: new Date(now - 7200000).toISOString(),
        classification: {
          subjectClass: 'animal',
          subjectSubtype: 'cat',
          subjectConfidence: 0.93,
          vibe: 'chaotic',
          intent: 'reaction',
          modelVersion: 'efficientnet_lite_v1.0',
          userCorrected: false,
        },
      },
      {
        id: 'stk_03',
        filePath: 'stickers/morning_fuel.webp',
        thumbPath: 'thumbs/morning_fuel.webp',
        imageUri: STICKER_ART.coffee,
        width: 512,
        height: 512,
        isAnimated: false,
        altText: 'Morning espresso fuel cup',
        sourceType: 'camera',
        createdAt: new Date(now - 86400000).toISOString(),
        classification: {
          subjectClass: 'object',
          subjectSubtype: 'food-drink',
          subjectConfidence: 0.94,
          vibe: 'cool',
          intent: 'greeting',
          modelVersion: 'efficientnet_lite_v1.0',
          userCorrected: false,
        },
      },
      {
        id: 'stk_04',
        filePath: 'stickers/laughing_tears.webp',
        thumbPath: 'thumbs/laughing_tears.webp',
        imageUri: STICKER_ART.laughingBadge,
        width: 512,
        height: 512,
        isAnimated: false,
        altText: 'Laughing tears reaction badge',
        sourceType: 'gallery',
        createdAt: new Date(now - 172800000).toISOString(),
        classification: {
          subjectClass: 'person',
          subjectSubtype: 'face-closeup',
          subjectConfidence: 0.91,
          vibe: 'laughing',
          intent: 'teasing',
          modelVersion: 'efficientnet_lite_v1.0',
          userCorrected: false,
        },
      },
      {
        id: 'stk_05',
        filePath: 'stickers/real_stamp.webp',
        thumbPath: 'thumbs/real_stamp.webp',
        imageUri: STICKER_ART.noCapText,
        width: 512,
        height: 512,
        isAnimated: false,
        altText: 'REAL. cyan die-line stamp',
        sourceType: 'screenshot',
        createdAt: new Date(now - 259200000).toISOString(),
        classification: {
          subjectClass: 'text',
          subjectSubtype: 'text-sign',
          subjectConfidence: 0.97,
          vibe: 'smug',
          intent: 'agreement',
          modelVersion: 'efficientnet_lite_v1.0',
          userCorrected: false,
        },
      },
      {
        id: 'stk_06',
        filePath: 'stickers/desk_plant.webp',
        thumbPath: 'thumbs/desk_plant.webp',
        imageUri: STICKER_ART.plant,
        width: 512,
        height: 512,
        isAnimated: false,
        altText: 'Smiling potted desk plant',
        sourceType: 'gallery',
        createdAt: new Date(now - 345600000).toISOString(),
        classification: {
          subjectClass: 'object',
          subjectSubtype: 'plant',
          subjectConfidence: 0.95,
          vibe: 'cute',
          intent: 'decoration',
          modelVersion: 'efficientnet_lite_v1.0',
          userCorrected: false,
        },
      },
    ];

    for (const item of samples) {
      this.stickers.set(item.id, item);
    }

    const starterPack: LocalPack = {
      id: 'pack_starter',
      name: 'Daily Reactions',
      trayStickerId: 'stk_01',
      stickerIds: ['stk_01', 'stk_02', 'stk_04', 'stk_05'],
      itemCount: 4,
      createdAt: new Date(now - 3600000).toISOString(),
    };
    this.packs.set(starterPack.id, starterPack);
    this.syncToStorage();
  }

  private seedWallPosts() {
    const now = Date.now();
    const posts: WallPost[] = [
      {
        id: 'post_01',
        authorHandle: 'maya.cuts',
        authorName: 'Maya Lin',
        authorTier: 'foil',
        caption: 'POV: the group chat just dropped a 4-minute voice note.',
        imageUri: STICKER_ART.chaoticCat,
        subjectClass: 'animal',
        subjectSubtype: 'cat',
        vibe: 'chaotic',
        dropTag: 'DROP #38',
        likeCount: 1284,
        collectCount: 642,
        remixCount: 89,
        likedByMe: false,
        collectedByMe: false,
        comments: [
          {
            id: 'c_01',
            authorHandle: 'kieran.p',
            content: 'Instant save. Used this 6 times already today.',
            createdAt: new Date(now - 1800000).toISOString(),
          },
          {
            id: 'c_02',
            authorHandle: 'sana.vinyl',
            content: 'The exclamation mark badge sends me every time.',
            createdAt: new Date(now - 900000).toISOString(),
          },
        ],
        createdAt: new Date(now - 5400000).toISOString(),
      },
      {
        id: 'post_02',
        authorHandle: 'devon.die',
        authorName: 'Devon Ross',
        authorTier: 'die_cutter',
        caption: 'Zero thoughts, just pure Monday morning espresso energy.',
        imageUri: STICKER_ART.coffee,
        subjectClass: 'object',
        subjectSubtype: 'food-drink',
        vibe: 'cool',
        likeCount: 912,
        collectCount: 418,
        remixCount: 34,
        likedByMe: false,
        collectedByMe: false,
        comments: [
          {
            id: 'c_03',
            authorHandle: 'raj.makes',
            content: 'Cyan steam lines look so clean on dark mode.',
            createdAt: new Date(now - 3200000).toISOString(),
          },
        ],
        createdAt: new Date(now - 14400000).toISOString(),
      },
      {
        id: 'post_03',
        authorHandle: 'arjun.k',
        authorName: 'Arjun Kulkarni',
        authorTier: 'foil',
        caption: 'When someone asks if the feature is shipped yet.',
        imageUri: STICKER_ART.noCapText,
        subjectClass: 'text',
        subjectSubtype: 'text-sign',
        vibe: 'smug',
        dropTag: 'DROP #38',
        likeCount: 1506,
        collectCount: 823,
        remixCount: 112,
        likedByMe: false,
        collectedByMe: false,
        comments: [],
        createdAt: new Date(now - 21600000).toISOString(),
      },
      {
        id: 'post_04',
        authorHandle: 'chloe.peel',
        authorName: 'Chloe Park',
        authorTier: 'cutter',
        caption: 'Goodest boy reaction for every single good news text.',
        imageUri: STICKER_ART.goldenDog,
        subjectClass: 'animal',
        subjectSubtype: 'dog',
        vibe: 'happy',
        dropTag: 'DROP #38',
        likeCount: 1104,
        collectCount: 510,
        remixCount: 57,
        likedByMe: false,
        collectedByMe: false,
        comments: [
          {
            id: 'c_04',
            authorHandle: 'maya.cuts',
            content: '10/10 cut-out around the ears!',
            createdAt: new Date(now - 4500000).toISOString(),
          },
        ],
        createdAt: new Date(now - 36000000).toISOString(),
      },
      {
        id: 'post_05',
        authorHandle: 'nina.studio',
        authorName: 'Nina Alvarez',
        authorTier: 'peeler',
        caption: 'Emotional support desk plant checking in on you.',
        imageUri: STICKER_ART.plant,
        subjectClass: 'object',
        subjectSubtype: 'plant',
        vibe: 'cute',
        likeCount: 648,
        collectCount: 295,
        remixCount: 19,
        likedByMe: false,
        collectedByMe: false,
        comments: [],
        createdAt: new Date(now - 72000000).toISOString(),
      },
      {
        id: 'post_06',
        authorHandle: 'sam.reacts',
        authorName: 'Sam Patel',
        authorTier: 'die_cutter',
        caption: 'Actual photo of me reading the meeting notes.',
        imageUri: STICKER_ART.laughingBadge,
        subjectClass: 'person',
        subjectSubtype: 'face-closeup',
        vibe: 'laughing',
        dropTag: 'DROP #38',
        likeCount: 834,
        collectCount: 389,
        remixCount: 41,
        likedByMe: false,
        collectedByMe: false,
        comments: [],
        createdAt: new Date(now - 90000000).toISOString(),
      },
    ];

    posts.forEach(p => this.wallPosts.set(p.id, p));
    this.syncToStorage();
  }

  // ---- Stickers ----
  public async getAllStickers(
    filterClass?: string,
    filterVibe?: string,
    searchQuery?: string,
    sortBy: 'newest' | 'subject' | 'vibe' = 'newest',
  ): Promise<LocalSticker[]> {
    let list = Array.from(this.stickers.values());

    if (filterClass && filterClass !== 'all') {
      list = list.filter(s => s.classification?.subjectClass === filterClass);
    }
    if (filterVibe) {
      list = list.filter(s => s.classification?.vibe === filterVibe);
    }
    if (searchQuery && searchQuery.trim().length > 0) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        s =>
          s.altText.toLowerCase().includes(q) ||
          s.classification?.subjectClass.toLowerCase().includes(q) ||
          s.classification?.subjectSubtype.toLowerCase().includes(q) ||
          s.classification?.vibe?.toLowerCase().includes(q) ||
          s.classification?.intent?.toLowerCase().includes(q),
      );
    }

    if (sortBy === 'subject') {
      return list.sort((a, b) =>
        (a.classification?.subjectClass || '').localeCompare(b.classification?.subjectClass || ''),
      );
    }
    if (sortBy === 'vibe') {
      return list.sort((a, b) =>
        (a.classification?.vibe || '').localeCompare(b.classification?.vibe || ''),
      );
    }
    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  public async saveSticker(sticker: LocalSticker): Promise<void> {
    this.stickers.set(sticker.id, sticker);
    this.syncToStorage();
  }

  public async updateSticker(id: string, patch: Partial<LocalSticker>): Promise<void> {
    const existing = this.stickers.get(id);
    if (!existing) return;
    this.stickers.set(id, { ...existing, ...patch });
    this.syncToStorage();
  }

  public async deleteSticker(id: string): Promise<void> {
    this.stickers.delete(id);
    for (const pack of this.packs.values()) {
      if (pack.stickerIds.includes(id)) {
        pack.stickerIds = pack.stickerIds.filter(sid => sid !== id);
        pack.itemCount = pack.stickerIds.length;
      }
    }
    this.syncToStorage();
  }

  public async getStickerCount(): Promise<number> {
    return this.stickers.size;
  }

  // ---- Packs ----
  public async createPack(name: string, trayStickerId: string, initialStickerIds: string[] = []): Promise<LocalPack> {
    const ids = Array.from(new Set([trayStickerId, ...initialStickerIds])).filter(Boolean).slice(0, 30);
    const pack: LocalPack = {
      id: `pack_${Date.now()}`,
      name: name.trim().slice(0, 30) || 'Untitled Pack',
      trayStickerId: ids[0] || trayStickerId,
      stickerIds: ids,
      itemCount: ids.length,
      createdAt: new Date().toISOString(),
    };
    this.packs.set(pack.id, pack);
    this.syncToStorage();
    return pack;
  }

  public async getPacks(): Promise<LocalPack[]> {
    return Array.from(this.packs.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }

  public async deletePack(packId: string): Promise<void> {
    this.packs.delete(packId);
    this.syncToStorage();
  }

  public async addStickerToPack(packId: string, stickerId: string): Promise<boolean> {
    const pack = this.packs.get(packId);
    if (!pack) return false;
    if (pack.stickerIds.length >= 30) {
      throw new Error('Pack limit reached (maximum 30 stickers for WhatsApp pack)');
    }
    if (!pack.stickerIds.includes(stickerId)) {
      pack.stickerIds.push(stickerId);
      pack.itemCount = pack.stickerIds.length;
      this.syncToStorage();
      return true;
    }
    return false;
  }

  public async removeStickerFromPack(packId: string, stickerId: string): Promise<void> {
    const pack = this.packs.get(packId);
    if (!pack) return;
    pack.stickerIds = pack.stickerIds.filter(id => id !== stickerId);
    pack.itemCount = pack.stickerIds.length;
    if (pack.trayStickerId === stickerId) {
      pack.trayStickerId = pack.stickerIds[0] || '';
    }
    this.syncToStorage();
  }

  public async getPackStickers(packId: string): Promise<LocalSticker[]> {
    const pack = this.packs.get(packId);
    if (!pack) return [];
    return pack.stickerIds
      .map(id => this.stickers.get(id))
      .filter((s): s is LocalSticker => s !== undefined);
  }

  // ---- Wall & Drops ----
  public async getWallPosts(filter: 'trending' | 'new' | 'drop' = 'trending'): Promise<WallPost[]> {
    const list = Array.from(this.wallPosts.values());
    if (filter === 'new') {
      return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    if (filter === 'drop') {
      return list
        .filter(p => Boolean(p.dropTag))
        .sort((a, b) => b.collectCount * 2 + b.remixCount * 3 + b.likeCount - (a.collectCount * 2 + a.remixCount * 3 + a.likeCount));
    }
    return list.sort(
      (a, b) =>
        b.likeCount + b.collectCount * 2 + b.remixCount * 3 -
        (a.likeCount + a.collectCount * 2 + a.remixCount * 3),
    );
  }

  public async toggleLikePost(postId: string): Promise<WallPost | null> {
    const post = this.wallPosts.get(postId);
    if (!post) return null;
    post.likedByMe = !post.likedByMe;
    post.likeCount += post.likedByMe ? 1 : -1;
    this.syncToStorage();
    return { ...post };
  }

  public async collectPostToWorkshop(postId: string): Promise<{ post: WallPost; sticker: LocalSticker } | null> {
    const post = this.wallPosts.get(postId);
    if (!post) return null;
    post.collectedByMe = true;
    post.collectCount += 1;

    const sticker: LocalSticker = {
      id: `stk_col_${Date.now()}`,
      filePath: `stickers/collect_${Date.now()}.webp`,
      thumbPath: `thumbs/collect_${Date.now()}.webp`,
      imageUri: post.imageUri,
      width: 512,
      height: 512,
      isAnimated: false,
      altText: post.caption,
      sourceType: 'collect',
      remixedFrom: {
        postId: post.id,
        authorHandle: post.authorHandle,
      },
      createdAt: new Date().toISOString(),
      classification: {
        subjectClass: post.subjectClass,
        subjectSubtype: post.subjectSubtype,
        subjectConfidence: 0.95,
        vibe: post.vibe,
        intent: 'reaction',
        modelVersion: 'wall_collect_v1',
        userCorrected: false,
      },
    };

    this.stickers.set(sticker.id, sticker);
    this.syncToStorage();
    return { post: { ...post }, sticker };
  }

  public async addCommentToPost(postId: string, content: string): Promise<WallPost | null> {
    const post = this.wallPosts.get(postId);
    if (!post || !content.trim()) return null;
    const handle = this.session?.handle || 'guest.peeler';
    post.comments.push({
      id: `c_${Date.now()}`,
      authorHandle: handle,
      content: content.trim().slice(0, 280),
      createdAt: new Date().toISOString(),
    });
    this.syncToStorage();
    return { ...post };
  }

  public async publishStickerToWall(
    sticker: LocalSticker,
    caption: string,
    enterDrop: boolean,
  ): Promise<WallPost> {
    const author = this.session || {
      handle: 'raj.makes',
      displayName: 'Raj',
      tier: 'cutter' as const,
    };

    const post: WallPost = {
      id: `post_${Date.now()}`,
      authorHandle: author.handle,
      authorName: author.displayName,
      authorTier: author.tier,
      caption: caption.trim() || sticker.altText,
      imageUri: sticker.imageUri || STICKER_ART.laughingBadge,
      subjectClass: sticker.classification?.subjectClass || 'other',
      subjectSubtype: sticker.classification?.subjectSubtype || 'unclassified',
      vibe: sticker.classification?.vibe || 'happy',
      dropTag: enterDrop ? 'DROP #38' : undefined,
      likeCount: 1,
      collectCount: 0,
      remixCount: 0,
      likedByMe: true,
      collectedByMe: false,
      comments: [],
      createdAt: new Date().toISOString(),
    };

    this.wallPosts.set(post.id, post);
    this.syncToStorage();
    return post;
  }

  // ---- Session ----
  public getSession(): LocalUserSession | null {
    return this.session;
  }

  public setSession(session: LocalUserSession | null): void {
    this.session = session;
    this.syncToStorage();
  }

  // ---- Export / Reset ----
  public exportLibraryJson(): string {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        app: 'Peel',
        version: '1.0.0',
        stickers: Array.from(this.stickers.values()),
        packs: Array.from(this.packs.values()),
      },
      null,
      2,
    );
  }

  public resetToShowcase(): void {
    this.stickers.clear();
    this.packs.clear();
    this.wallPosts.clear();
    this.seedDefaults();
    this.seedWallPosts();
  }
}

export const localDb = new LocalDatabaseStore();
export { CREATE_TABLES_SQL };
