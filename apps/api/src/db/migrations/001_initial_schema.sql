-- 001_initial_schema.sql
-- PostgreSQL 16 Schema for Peel The Wall backend services
-- Matches specifications in docs/07-data-model-and-api.md

CREATE EXTENSION IF NOT EXISTS "citext";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enums
CREATE TYPE account_state_enum AS ENUM (
    'active',
    'restricted',
    'suspended',
    'pending_deletion',
    'deleted'
);

CREATE TYPE maker_tier_enum AS ENUM (
    'peeler',
    'cutter',
    'die_cutter',
    'foil'
);

CREATE TYPE subject_class_enum AS ENUM (
    'person',
    'animal',
    'object',
    'text',
    'scene',
    'other',
    'unsorted'
);

CREATE TYPE post_state_enum AS ENUM (
    'pending_review',
    'live',
    'rejected',
    'removed',
    'deleted'
);

-- Users Table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    handle CITEXT UNIQUE NOT NULL CHECK (handle ~ '^[a-z0-9_.]{3,20}$'),
    display_name TEXT NOT NULL CHECK (char_length(display_name) <= 40),
    bio TEXT DEFAULT '' CHECK (char_length(bio) <= 160),
    avatar_key TEXT NULL,
    email CITEXT UNIQUE NULL,
    phone_hash BYTEA UNIQUE NULL,
    birth_year INT NOT NULL,
    account_state account_state_enum NOT NULL DEFAULT 'active',
    tier maker_tier_enum NOT NULL DEFAULT 'peeler',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_handle ON users(handle);
CREATE INDEX idx_users_account_state ON users(account_state);
CREATE INDEX idx_users_created_at ON users(created_at);

-- Stickers Table
CREATE TABLE stickers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    object_key TEXT NOT NULL,
    width INT NOT NULL,
    height INT NOT NULL,
    file_size INT NOT NULL CHECK (file_size <= 524288), -- 500 KB limit
    is_animated BOOLEAN NOT NULL DEFAULT FALSE,
    alt_text TEXT NOT NULL CHECK (char_length(alt_text) > 0),
    parent_sticker_id UUID NULL REFERENCES stickers(id) ON DELETE SET NULL,
    lineage_depth INT NOT NULL DEFAULT 0 CHECK (lineage_depth <= 3),
    root_sticker_id UUID NULL,
    content_hash BYTEA NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_stickers_owner_id ON stickers(owner_id);
CREATE INDEX idx_stickers_parent_id ON stickers(parent_sticker_id);
CREATE INDEX idx_stickers_root_id ON stickers(root_sticker_id);
CREATE INDEX idx_stickers_content_hash ON stickers(content_hash);

-- Classifications Table (1:1 with stickers)
CREATE TABLE classifications (
    sticker_id UUID PRIMARY KEY REFERENCES stickers(id) ON DELETE CASCADE,
    subject_class subject_class_enum NOT NULL,
    subject_subtype TEXT NOT NULL,
    subject_confidence REAL NOT NULL,
    vibe TEXT NULL,
    vibe_confidence REAL NULL,
    intent TEXT NULL,
    model_version TEXT NOT NULL,
    user_corrected BOOLEAN NOT NULL DEFAULT FALSE
);

-- Packs Table
CREATE TABLE packs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL CHECK (char_length(name) <= 30),
    tray_sticker_id UUID NOT NULL REFERENCES stickers(id),
    is_public BOOLEAN NOT NULL DEFAULT TRUE,
    item_count INT NOT NULL DEFAULT 0 CHECK (item_count <= 30),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_packs_owner_id ON packs(owner_id);

-- Pack Items Table
CREATE TABLE pack_items (
    pack_id UUID NOT NULL REFERENCES packs(id) ON DELETE CASCADE,
    sticker_id UUID NOT NULL REFERENCES stickers(id) ON DELETE CASCADE,
    position INT NOT NULL CHECK (position >= 0 AND position < 30),
    PRIMARY KEY (pack_id, sticker_id),
    UNIQUE (pack_id, position)
);

-- Drops Table (Weekly Theme Competition)
CREATE TABLE drops (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    theme TEXT NOT NULL,
    description TEXT NOT NULL,
    starts_at TIMESTAMPTZ NOT NULL,
    ends_at TIMESTAMPTZ NOT NULL,
    frozen_at TIMESTAMPTZ NOT NULL, -- Saturday 23:59 UTC
    published_at TIMESTAMPTZ NOT NULL, -- Sunday 20:00 local
    status TEXT NOT NULL DEFAULT 'upcoming'
);

-- Posts Table
CREATE TABLE posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    author_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    sticker_id UUID NULL REFERENCES stickers(id) ON DELETE CASCADE,
    pack_id UUID NULL REFERENCES packs(id) ON DELETE CASCADE,
    caption TEXT DEFAULT '' CHECK (char_length(caption) <= 140),
    drop_id UUID NULL REFERENCES drops(id) ON DELETE SET NULL,
    state post_state_enum NOT NULL DEFAULT 'pending_review',
    rejection_reason TEXT NULL,
    like_count INT NOT NULL DEFAULT 0,
    comment_count INT NOT NULL DEFAULT 0,
    collect_count INT NOT NULL DEFAULT 0,
    remix_count INT NOT NULL DEFAULT 0,
    engagement_score REAL NOT NULL DEFAULT 0.0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (
        (sticker_id IS NOT NULL AND pack_id IS NULL) OR
        (sticker_id IS NULL AND pack_id IS NOT NULL)
    )
);

CREATE INDEX idx_posts_state_created ON posts(state, created_at DESC);
CREATE INDEX idx_posts_drop_engagement ON posts(drop_id, engagement_score DESC);
CREATE INDEX idx_posts_author_id ON posts(author_id);

-- Drop Entries
CREATE TABLE drop_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    drop_id UUID NOT NULL REFERENCES drops(id) ON DELETE CASCADE,
    post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    author_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    rank INT NULL,
    frozen_score REAL NULL,
    UNIQUE (drop_id, post_id)
);
