/**
 * Peel Local SQLite Schema
 * From docs/07-data-model-and-api.md
 * Supports 100% offline Workshop operations and future sync.
 */

export const CREATE_TABLES_SQL = `
-- 1. stickers: private library storage
CREATE TABLE IF NOT EXISTS stickers (
    id TEXT PRIMARY KEY,
    file_path TEXT NOT NULL,
    thumb_path TEXT NOT NULL,
    width INTEGER NOT NULL,
    height INTEGER NOT NULL,
    is_animated INTEGER NOT NULL DEFAULT 0,
    alt_text TEXT NOT NULL,
    source_type TEXT NOT NULL, -- camera, gallery, screenshot, paste
    created_at TEXT NOT NULL,
    deleted_at TEXT NULL
);

CREATE INDEX IF NOT EXISTS idx_stickers_created ON stickers(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_stickers_deleted ON stickers(deleted_at);

-- 2. classifications: 3-axis taxonomy (1:1 with stickers)
CREATE TABLE IF NOT EXISTS classifications (
    sticker_id TEXT PRIMARY KEY,
    subject_class TEXT NOT NULL,
    subject_subtype TEXT NOT NULL,
    subject_confidence REAL NOT NULL,
    vibe TEXT NULL,
    intent TEXT NULL,
    model_version TEXT NOT NULL,
    user_corrected INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY(sticker_id) REFERENCES stickers(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_class_subject ON classifications(subject_class);
CREATE INDEX IF NOT EXISTS idx_class_vibe ON classifications(vibe);
CREATE INDEX IF NOT EXISTS idx_class_intent ON classifications(intent);

-- 3. embeddings: 512-dim MobileCLIP vectors for natural-language search
CREATE TABLE IF NOT EXISTS embeddings (
    sticker_id TEXT PRIMARY KEY,
    vector BLOB NOT NULL,
    model_version TEXT NOT NULL,
    FOREIGN KEY(sticker_id) REFERENCES stickers(id) ON DELETE CASCADE
);

-- 4. face_clusters & face_instances: opt-in people clustering
CREATE TABLE IF NOT EXISTS face_clusters (
    cluster_id TEXT PRIMARY KEY,
    label TEXT NOT NULL,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS face_instances (
    sticker_id TEXT NOT NULL,
    cluster_id TEXT NOT NULL,
    embedding BLOB NOT NULL,
    PRIMARY KEY(sticker_id, cluster_id),
    FOREIGN KEY(sticker_id) REFERENCES stickers(id) ON DELETE CASCADE,
    FOREIGN KEY(cluster_id) REFERENCES face_clusters(cluster_id) ON DELETE CASCADE
);

-- 5. packs & pack_items: up to 30 stickers per pack for WhatsApp export
CREATE TABLE IF NOT EXISTS packs (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    tray_sticker_id TEXT NOT NULL,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS pack_items (
    pack_id TEXT NOT NULL,
    sticker_id TEXT NOT NULL,
    position INTEGER NOT NULL,
    PRIMARY KEY(pack_id, sticker_id),
    UNIQUE(pack_id, position),
    FOREIGN KEY(pack_id) REFERENCES packs(id) ON DELETE CASCADE,
    FOREIGN KEY(sticker_id) REFERENCES stickers(id) ON DELETE CASCADE
);

-- 6. tags: free user tags
CREATE TABLE IF NOT EXISTS tags (
    sticker_id TEXT NOT NULL,
    tag TEXT NOT NULL,
    PRIMARY KEY(sticker_id, tag),
    FOREIGN KEY(sticker_id) REFERENCES stickers(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_tags_tag ON tags(tag);

-- 7. export_log: powers learned top-3 share targets
CREATE TABLE IF NOT EXISTS export_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sticker_id TEXT NOT NULL,
    target_app TEXT NOT NULL, -- whatsapp, telegram, instagram, clipboard
    exported_at TEXT NOT NULL,
    FOREIGN KEY(sticker_id) REFERENCES stickers(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_export_target ON export_log(target_app);

-- 8. sync_state: prepared from v1 for Phase 4 cloud backup
CREATE TABLE IF NOT EXISTS sync_state (
    entity TEXT NOT NULL, -- sticker, pack, reaction
    local_id TEXT NOT NULL,
    remote_id TEXT NULL,
    last_synced_at TEXT NULL,
    dirty INTEGER NOT NULL DEFAULT 1,
    PRIMARY KEY(entity, local_id)
);
`;
