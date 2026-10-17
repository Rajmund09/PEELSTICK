# 07 — Data Model and API

## Entity relationships

```
User ─┬─< Sticker (posted copies)
      ├─< Pack
      ├─< Post ──< Comment
      ├─< Follow >─ User
      ├─< Like >─ Post
      ├─< Collect >─ Sticker
      ├─< DropEntry >─ Drop
      └─< Report

Sticker ─┬─ Classification (1:1)
         ├─< StickerTag
         ├─< PackItem >─ Pack
         └─ parent_sticker_id ──► Sticker   (remix lineage, self-referential)
```

---

## Server tables (PostgreSQL)

Only what the Wall needs. The private library never appears here unless backup
is enabled.

### users
| Column | Type | Notes |
|---|---|---|
| id | uuid pk | |
| handle | citext unique | 3–20 chars, `^[a-z0-9_.]+$`, reserved list enforced |
| display_name | text | ≤40 |
| bio | text | ≤160 |
| avatar_key | text null | |
| email | citext null unique | |
| phone_hash | bytea null unique | hashed with a server pepper, never plaintext |
| birth_year | int | age gating only; not displayed |
| account_state | enum | active, restricted, suspended, pending_deletion, deleted |
| tier | enum | peeler, cutter, die_cutter, foil |
| created_at, updated_at | timestamptz | |

Index: `handle`, `account_state`, `created_at`.

### stickers
| Column | Type | Notes |
|---|---|---|
| id | uuid pk | |
| owner_id | uuid fk users | |
| object_key | text | S3 key |
| width, height | int | |
| file_size | int | bytes |
| is_animated | bool | |
| alt_text | text | required, non-empty |
| parent_sticker_id | uuid null fk stickers | remix lineage |
| lineage_depth | int | 0 for originals, capped at 3 |
| root_sticker_id | uuid null | denormalised for fast tree queries |
| content_hash | bytea | perceptual hash, for duplicate and known-bad matching |
| created_at | timestamptz | |

Index: `owner_id`, `parent_sticker_id`, `root_sticker_id`, `content_hash`.

### classifications
| Column | Type | Notes |
|---|---|---|
| sticker_id | uuid pk fk | |
| subject_class | enum | person, animal, object, text, scene, other |
| subject_subtype | text | leaf from file 04 taxonomy |
| subject_confidence | real | |
| vibe | text null | |
| vibe_confidence | real null | |
| intent | text null | |
| model_version | text | **required** — without this you cannot reason about a regression |
| user_corrected | bool | |

### packs
`id, owner_id, name (≤30), tray_sticker_id, is_public, item_count, created_at`
Constraint: `item_count <= 30`.

### pack_items
`pack_id, sticker_id, position` — composite pk `(pack_id, sticker_id)`,
unique `(pack_id, position)`.

### posts
| Column | Type | Notes |
|---|---|---|
| id | uuid pk | |
| author_id | uuid fk users | |
| sticker_id | uuid null fk | single-sticker post |
| pack_id | uuid null fk | pack post |
| caption | text | ≤140 |
| drop_id | uuid null fk drops | |
| state | enum | pending_review, live, rejected, removed, deleted |
| rejection_reason | text null | |
| like_count, comment_count, collect_count, remix_count | int | denormalised |
| engagement_score | real | see file 09 |
| created_at | timestamptz | |

Check: exactly one of `sticker_id`, `pack_id` is non-null.
Index: `(state, created_at desc)`, `(drop_id, engagement_score desc)`, `author_id`.

### comments
`id, post_id, author_id, parent_comment_id (null, one level only), body (≤280),
state (live/removed/deleted), created_at`

### likes / collects
`(user_id, post_id, created_at)` and `(user_id, sticker_id, created_at)` —
composite primary keys, which makes double-liking impossible at the database
level rather than in application code.

### follows
`(follower_id, followee_id, created_at)` — composite pk, check
`follower_id <> followee_id`.

### drops
`id, week_iso (unique, e.g. '2026-W38'), theme, description, opens_at,
closes_at, published_at, entry_count, state (upcoming/open/frozen/published)`

### drop_entries
`(drop_id, post_id)` pk, `final_rank int null, frozen_score real null`
Frozen score is written once at freeze time and never recomputed — this is what
makes a published leaderboard auditable.

### reports
`id, reporter_id, target_type (post/comment/user/sticker), target_id, reason
(enum), note (≤500), state (open/reviewing/actioned/dismissed), reviewer_id,
resolved_at, created_at`

### moderation_actions
`id, actor_id (null for automated), target_type, target_id, action (enum),
reason, evidence_key, created_at` — append-only, never updated or deleted.

---

## Local device schema (SQLite)

```
stickers(id, file_path, thumb_path, width, height, is_animated,
         alt_text, source_type, created_at, deleted_at)

classifications(sticker_id, subject_class, subject_subtype, subject_confidence,
                vibe, intent, model_version, user_corrected)

embeddings(sticker_id, vector BLOB, model_version)

face_clusters(cluster_id, label, created_at)          -- opt-in only
face_instances(sticker_id, cluster_id, embedding BLOB) -- opt-in only

packs(id, name, tray_sticker_id, created_at)
pack_items(pack_id, sticker_id, position)
tags(sticker_id, tag)
export_log(sticker_id, target_app, exported_at)        -- powers "your top targets"
sync_state(entity, local_id, remote_id, last_synced_at, dirty)
```

`sync_state` exists from v1 even though sync ships in Phase 4. Retrofitting a
sync layer onto a schema that never anticipated it is a rewrite.

---

## API conventions

- Base: `https://api.peel.app/v1`
- JSON only. `snake_case` fields.
- Auth: `Authorization: Bearer <access_token>`
- Cursor pagination only — never offset. `?cursor=<opaque>&limit=20`, max 50.
- Idempotency: `Idempotency-Key` header required on all POSTs that create
  content. Keys retained 24h.
- Errors: consistent envelope, machine-readable code, human-readable message.

```json
{
  "error": {
    "code": "pack_limit_reached",
    "message": "Pack is full. WhatsApp allows 30 stickers.",
    "field": "sticker_ids",
    "request_id": "req_01J9..."
  }
}
```

Error codes are a stable contract. Never change one; add a new one.

---

## Endpoints

### Auth
```
POST   /auth/otp/request      { phone }                → 202
POST   /auth/otp/verify       { phone, code }          → tokens
POST   /auth/oauth            { provider, id_token }   → tokens
POST   /auth/refresh          { refresh_token }        → tokens
POST   /auth/logout                                    → 204
```

### Users
```
GET    /users/me
PATCH  /users/me              { display_name, bio, avatar_key }
GET    /users/:handle
GET    /users/:handle/posts
GET    /users/:handle/packs
GET    /users/:handle/book
POST   /users/:handle/follow
DELETE /users/:handle/follow
POST   /users/:handle/block
DELETE /users/me              { confirm: true }   → 14-day grace, then purge
GET    /users/me/export                           → job id, emailed when ready
```

### Content
```
POST   /uploads/presign       { content_type, byte_size } → { url, object_key }
POST   /stickers              { object_key, alt_text, classification, parent_sticker_id? }
GET    /stickers/:id
GET    /stickers/:id/lineage                      → ancestry + descendants, depth ≤3
DELETE /stickers/:id
POST   /packs                 { name, sticker_ids[], tray_sticker_id }
GET    /packs/:id
PATCH  /packs/:id
```

### Social
```
POST   /posts                 { sticker_id | pack_id, caption, tags[], drop_id? }
GET    /posts/:id
DELETE /posts/:id
GET    /feed?tab=drop|following|fresh&cursor=
POST   /posts/:id/like        DELETE /posts/:id/like
POST   /stickers/:id/collect  DELETE /stickers/:id/collect
GET    /posts/:id/comments    POST /posts/:id/comments  { body, parent_comment_id? }
DELETE /comments/:id
POST   /reports               { target_type, target_id, reason, note }
```

### Drops
```
GET    /drops/current         → theme, closes_at, entry_count, your_entry
GET    /drops/:week           → published results, top 50
GET    /drops/:week/me        → your rank, score, percentile
GET    /drops/upcoming        → next 4 themes (announced in advance)
```

---

## Rate limits

Per account, sliding window. Returned in `X-RateLimit-*` headers; `429` with
`Retry-After` when exceeded.

| Endpoint group | Limit |
|---|---|
| OTP request | 5 / hour / phone, 20 / hour / IP |
| Post create | 20 / hour, 60 / day |
| Comment | 10 / min, 100 / hour |
| Like / collect | 60 / min |
| Follow | 30 / hour, 200 / day |
| Report | 20 / hour |
| Feed read | 600 / hour |
| Presign | 100 / hour |

New accounts (< 48h old) get half of every limit above. This single rule stops
most spam-farm behaviour at near-zero cost.
