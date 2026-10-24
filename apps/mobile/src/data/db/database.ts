/**
 * Peel Local Database Interface
 * SQLite & localStorage storage abstraction for offline sticker library
 * From docs/07-data-model-and-api.md
 */

import { CREATE_TABLES_SQL } from './schema';
import type { SubjectClass, Vibe, Intent } from '@peelstick/taxonomy';

export interface LocalSticker {
  id: string;
  filePath: string;
  thumbPath: string;
  imageUri?: string; // Base64 data URL or local file URI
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

const STORAGE_STICKERS_KEY = 'peel_local_stickers_v1';
const STORAGE_PACKS_KEY = 'peel_local_packs_v1';

class LocalDatabaseStore {
  private stickers: Map<string, LocalSticker> = new Map();
  private packs: Map<string, LocalPack> = new Map();
  private packItems: Map<string, string[]> = new Map();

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
          packsList.forEach(p => this.packs.set(p.id, p));
        }
      } catch (e) {
        console.warn('Failed to load local storage:', e);
      }
    }

    if (this.stickers.size === 0) {
      this.seedDefaults();
    }
  }

  private syncToStorage() {
    const storage = this.getStorage();
    if (storage) {
      try {
        const stickersList = Array.from(this.stickers.values());
        storage.setItem(STORAGE_STICKERS_KEY, JSON.stringify(stickersList));

        const packsList = Array.from(this.packs.values());
        storage.setItem(STORAGE_PACKS_KEY, JSON.stringify(packsList));
      } catch (e) {
        console.warn('Failed to sync to local storage:', e);
      }
    }
  }

  private seedDefaults() {
    const samples: LocalSticker[] = [
      {
        id: 'stk_01',
        filePath: 'stickers/golden_retriever.webp',
        thumbPath: 'thumbs/golden_retriever.webp',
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
        filePath: 'stickers/laughing_face.webp',
        thumbPath: 'thumbs/laughing_face.webp',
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
        filePath: 'stickers/coffee_cup.webp',
        thumbPath: 'thumbs/coffee_cup.webp',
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
        filePath: 'stickers/chaotic_cat.webp',
        thumbPath: 'thumbs/chaotic_cat.webp',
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
    this.syncToStorage();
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
    this.syncToStorage();
  }

  public async deleteSticker(id: string): Promise<void> {
    this.stickers.delete(id);
    this.syncToStorage();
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
    this.syncToStorage();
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
      this.syncToStorage();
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
