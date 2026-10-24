/**
 * Peel Local Database Interface
 * SQLite storage abstraction for offline sticker library
 */

import { CREATE_TABLES_SQL } from './schema';
import type { SubjectClass, Vibe, Intent } from '@peelstick/taxonomy';

export interface LocalSticker {
  id: string;
  filePath: string;
  thumbPath: string;
  width: number;
  height: number;
  isAnimated: boolean;
  altText: string;
  sourceType: 'camera' | 'gallery' | 'screenshot' | 'paste';
  createdAt: string;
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
  itemCount: number;
  createdAt: string;
}

// In-memory fallback and simulation layer for Expo environments before native SQLite bindings initialize
class LocalDatabaseStore {
  private stickers: Map<string, LocalSticker> = new Map();
  private packs: Map<string, LocalPack> = new Map();
  private packItems: Map<string, string[]> = new Map(); // packId -> stickerIds

  constructor() {
    this.seedDefaults();
  }

  private seedDefaults() {
    // Initial sample stickers to test 60fps grid rendering and 3-axis filters
    const samples: LocalSticker[] = [
      {
        id: 'stk_01',
        filePath: 'mock://stickers/golden_retriever.webp',
        thumbPath: 'mock://thumbs/golden_retriever.webp',
        width: 512,
        height: 512,
        isAnimated: false,
        altText: 'A happy golden retriever smiling with tongue out',
        sourceType: 'camera',
        createdAt: new Date(Date.now() - 3600000).toISOString(),
        classification: {
          subjectClass: 'animal',
          subjectSubtype: 'dog',
          subjectConfidence: 0.94,
          vibe: 'happy',
          intent: 'reaction',
          modelVersion: 'efficientnet_lite_v1.0',
          userCorrected: false,
        },
      },
      {
        id: 'stk_02',
        filePath: 'mock://stickers/laughing_face.webp',
        thumbPath: 'mock://thumbs/laughing_face.webp',
        width: 512,
        height: 512,
        isAnimated: false,
        altText: 'Friend laughing hysterically mid-sentence',
        sourceType: 'gallery',
        createdAt: new Date(Date.now() - 7200000).toISOString(),
        classification: {
          subjectClass: 'person',
          subjectSubtype: 'face-closeup',
          subjectConfidence: 0.89,
          vibe: 'laughing',
          intent: 'teasing',
          modelVersion: 'efficientnet_lite_v1.0',
          userCorrected: false,
        },
      },
      {
        id: 'stk_03',
        filePath: 'mock://stickers/coffee_cup.webp',
        thumbPath: 'mock://thumbs/coffee_cup.webp',
        width: 512,
        height: 512,
        isAnimated: false,
        altText: 'Morning espresso cup with steam rising',
        sourceType: 'camera',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        classification: {
          subjectClass: 'object',
          subjectSubtype: 'food-drink',
          subjectConfidence: 0.92,
          vibe: 'neutral',
          intent: 'greeting',
          modelVersion: 'efficientnet_lite_v1.0',
          userCorrected: false,
        },
      },
      {
        id: 'stk_04',
        filePath: 'mock://stickers/chaotic_cat.webp',
        thumbPath: 'mock://thumbs/chaotic_cat.webp',
        width: 512,
        height: 512,
        isAnimated: false,
        altText: 'Ginger cat knocking a glass off the table',
        sourceType: 'camera',
        createdAt: new Date(Date.now() - 172800000).toISOString(),
        classification: {
          subjectClass: 'animal',
          subjectSubtype: 'cat',
          subjectConfidence: 0.88,
          vibe: 'chaotic',
          intent: 'reaction',
          modelVersion: 'efficientnet_lite_v1.0',
          userCorrected: false,
        },
      },
    ];

    for (const item of samples) {
      this.stickers.set(item.id, item);
    }
  }

  public async getAllStickers(filterClass?: string, filterVibe?: string): Promise<LocalSticker[]> {
    let list = Array.from(this.stickers.values());

    if (filterClass && filterClass !== 'all') {
      list = list.filter(s => s.classification?.subjectClass === filterClass);
    }

    if (filterVibe) {
      list = list.filter(s => s.classification?.vibe === filterVibe);
    }

    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  public async saveSticker(sticker: LocalSticker): Promise<void> {
    this.stickers.set(sticker.id, sticker);
  }

  public async deleteSticker(id: string): Promise<void> {
    this.stickers.delete(id);
  }

  public async getStickerCount(): Promise<number> {
    return this.stickers.size;
  }

  // Pack Management (US-11: max 30 stickers per pack)
  public async createPack(name: string, trayStickerId: string): Promise<LocalPack> {
    const pack: LocalPack = {
      id: `pack_${Date.now()}`,
      name: name.slice(0, 30),
      trayStickerId,
      itemCount: 0,
      createdAt: new Date().toISOString(),
    };
    this.packs.set(pack.id, pack);
    this.packItems.set(pack.id, []);
    return pack;
  }

  public async getPacks(): Promise<LocalPack[]> {
    return Array.from(this.packs.values());
  }

  public async addStickerToPack(packId: string, stickerId: string): Promise<boolean> {
    const pack = this.packs.get(packId);
    if (!pack) return false;

    const items = this.packItems.get(packId) || [];
    if (items.length >= 30) {
      throw new Error('Pack limit reached (maximum 30 stickers for WhatsApp pack)');
    }

    if (!items.includes(stickerId)) {
      items.push(stickerId);
      this.packItems.set(packId, items);
      pack.itemCount = items.length;
      return true;
    }
    return false;
  }

  public async getPackStickers(packId: string): Promise<LocalSticker[]> {
    const itemIds = this.packItems.get(packId) || [];
    return itemIds
      .map(id => this.stickers.get(id))
      .filter((s): s is LocalSticker => s !== undefined);
  }
}

export const localDb = new LocalDatabaseStore();
export { CREATE_TABLES_SQL };
