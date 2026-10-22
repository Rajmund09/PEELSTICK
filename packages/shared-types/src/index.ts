/**
 * Peel Shared Domain Models and API Types
 * Based on docs/07-data-model-and-api.md
 */

import type {
  SubjectClass,
  SubjectSubtype,
  Vibe,
  Intent,
  ClassificationResult,
} from '@peelstick/taxonomy';

export type {
  SubjectClass,
  SubjectSubtype,
  Vibe,
  Intent,
  ClassificationResult,
};

// -----------------------------------------------------------------------------
// Identity & User Types
// -----------------------------------------------------------------------------

export type AccountState =
  | 'active'
  | 'restricted'
  | 'suspended'
  | 'pending_deletion'
  | 'deleted';

export type MakerTier = 'peeler' | 'cutter' | 'die_cutter' | 'foil';

export interface User {
  id: string; // UUIDv7
  handle: string; // 3-20 chars, ^[a-z0-9_.]+$
  displayName: string; // <= 40 chars
  bio: string; // <= 160 chars
  avatarKey: string | null;
  email: string | null;
  birthYear: number;
  accountState: AccountState;
  tier: MakerTier;
  createdAt: string; // ISO 8601
  updatedAt: string;
}

export interface UserProfile extends User {
  followerCount: number;
  followingCount: number;
  packCount: number;
  postedStickerCount: number;
  isFollowing?: boolean;
}

// -----------------------------------------------------------------------------
// Sticker & Pack Types
// -----------------------------------------------------------------------------

export interface Sticker {
  id: string; // UUIDv7
  ownerId: string;
  objectKey: string; // S3 / R2 storage key
  width: number;
  height: number;
  fileSize: number; // in bytes (<= 500 KB target)
  isAnimated: boolean;
  altText: string;
  parentStickerId: string | null; // Remix lineage
  lineageDepth: number; // 0 for originals, max 3
  rootStickerId: string | null; // Denormalized root for lineage queries
  contentHash: string; // Perceptual hash
  createdAt: string;
}

export interface StickerWithClassification extends Sticker {
  classification: ClassificationResult;
  tags: string[];
}

export interface Pack {
  id: string; // UUIDv7
  ownerId: string;
  name: string; // <= 30 chars
  trayStickerId: string;
  isPublic: boolean;
  itemCount: number; // Max 30 stickers
  createdAt: string;
}

export interface PackItem {
  packId: string;
  stickerId: string;
  position: number; // 0-based index
}

// -----------------------------------------------------------------------------
// Social, Wall & Feed Types
// -----------------------------------------------------------------------------

export type PostState =
  | 'pending_review'
  | 'live'
  | 'rejected'
  | 'removed'
  | 'deleted';

export interface Post {
  id: string; // UUIDv7
  authorId: string;
  stickerId: string | null;
  packId: string | null;
  caption: string; // <= 140 chars
  dropId: string | null;
  state: PostState;
  rejectionReason: string | null;
  likeCount: number;
  commentCount: number;
  collectCount: number;
  remixCount: number;
  engagementScore: number;
  createdAt: string;
}

export interface Comment {
  id: string; // UUIDv7
  postId: string;
  authorId: string;
  content: string; // <= 280 chars
  createdAt: string;
}

export interface Drop {
  id: string; // UUIDv7
  theme: string;
  description: string;
  startsAt: string;
  endsAt: string;
  frozenAt: string; // Saturday 23:59 UTC
  publishedAt: string; // Sunday 20:00 local
  status: 'upcoming' | 'active' | 'evaluating' | 'completed';
}

export interface DropEntry {
  id: string;
  dropId: string;
  postId: string;
  authorId: string;
  rank: number | null; // 1 to 50
  frozenScore: number | null;
}

// -----------------------------------------------------------------------------
// Moderation & Safety Types
// -----------------------------------------------------------------------------

export type ReportCategory =
  | 'csam'
  | 'ncii'
  | 'harassment_this_is_me'
  | 'hate_symbol'
  | 'violence'
  | 'copyright'
  | 'spam_farming';

export interface Report {
  id: string;
  reporterId: string | null;
  targetPostId: string | null;
  targetStickerId: string | null;
  category: ReportCategory;
  details: string | null;
  createdAt: string;
}

// -----------------------------------------------------------------------------
// API Request & Response Contracts
// -----------------------------------------------------------------------------

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface HealthCheckResponse {
  status: 'ok' | 'degraded';
  version: string;
  timestamp: string;
  services: {
    database: boolean;
    redis: boolean;
    storage: boolean;
  };
}
