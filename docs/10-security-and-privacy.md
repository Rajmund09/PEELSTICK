# 10 — Security and Privacy

## The core privacy position

An app that asks people to point a camera at their friends and family is asking
for a lot of trust. The architecture in file 06 gives a real answer rather than
a policy answer: **nothing leaves the device unless the user posts it.**

Say it in the UI, at the moment it matters — on the first run, and on the
consent sheet before the first upload — not only in a settings page nobody opens.

---

## Threat model

Assets worth protecting, in priority order:

1. **Private sticker libraries** — often photos of children, family, homes
2. **Face embeddings** — biometric data with regulatory weight in most
   jurisdictions
3. **Account credentials and sessions**
4. **Phone numbers and emails**
5. **Posted content and the social graph**
6. **Moderation evidence** — sensitive by definition

Adversaries considered:

| Adversary | Goal | Primary defence |
|---|---|---|
| Opportunistic attacker | Scrape content, enumerate users | Rate limits, signed URLs, no sequential IDs |
| Malicious user | Harass, impersonate, post abuse | Moderation stack (file 11), blocking, consent flows |
| Account thief | Take over a popular account | OTP rate limiting, refresh rotation, reuse detection, device notifications |
| Thief with the physical device | Read the sticker library | App-private storage, encryption at rest, optional app lock |
| Insider | Browse user data | Least privilege, no production data in dev, audited admin access |
| Model-extraction attacker | Steal the bundled models | Accepted risk — low value, mitigation cost exceeds benefit |
| State-level adversary | Targeted surveillance | Explicitly out of scope; do not claim protection you can't provide |

---

## Controls

### Client

- Sticker files in app-private storage, never the shared gallery or media store.
  A sticker of a child must not appear in every app with photo permission.
- Local database and embeddings encrypted at rest using the platform keystore
  (Android Keystore / iOS Keychain + Data Protection class
  `CompleteUntilFirstUserAuthentication`).
- Optional **app lock** (biometric or PIN) gating the whole Library.
- Certificate pinning on the API domain, with a backup pin and a documented
  rotation procedure — a pin with no rotation plan is an outage waiting to happen.
- No image data in analytics events, crash reports, or logs. Ever. Add an
  automated test that fails the build if an image buffer reaches the analytics
  SDK.
- Screenshot detection is **not** implemented. It's theatre, it doesn't work,
  and it implies a protection that doesn't exist.
- Clipboard: stickers copied to the clipboard are marked sensitive where the
  platform supports it.

### Transport
TLS 1.3 minimum. HSTS with preload. No plaintext fallback anywhere.

### API and auth

- Access tokens 15 min, refresh tokens 30 days, single-use with rotation.
  Reuse of a consumed refresh token invalidates the entire family and notifies
  the user — this is what catches a stolen token.
- OTP: 6 digits, 5-minute expiry, 5 attempts, then a 15-minute lockout. Rate
  limited per phone *and* per IP (both, because either alone is trivially bypassed).
- Presigned upload URLs: 5-minute expiry, content-type and max-size constrained,
  single use.
- CDN URLs signed with 24h expiry. No permanently public object URLs.
- All IDs are UUIDv7 — never sequential. Sequential IDs make the entire corpus
  enumerable by anyone with a for-loop.
- Authorisation checked on every object access, server-side, against the
  requesting user. The most common vulnerability class in apps like this is
  IDOR: a valid token fetching someone else's object. Write an integration test
  per endpoint that asserts a 404 (not 403 — don't confirm existence) for a
  non-owner.

### Server and infrastructure

- Least-privilege IAM per service. The Social service has no access to the
  moderation-evidence bucket.
- Secrets in a managed secret store, rotated quarterly, never in environment
  files committed anywhere.
- Production data never copied to development. Seed data is synthetic.
- Admin actions logged to an append-only audit store with actor, target,
  reason, timestamp.
- Dependency scanning and container scanning in CI; a critical CVE blocks deploy.
- Annual third-party penetration test once there's revenue; before that, at
  minimum a structured self-review against the OWASP Mobile and API Top 10.

### Upload validation
Never trust a client-declared content type. Verify magic bytes, re-encode every
uploaded image server-side (which strips embedded payloads and any surviving
EXIF), enforce dimension and size ceilings, and reject anything with an
implausible decompressed size.

### EXIF
Stripped at cut-out time, on-device, before the file is even written. GPS
coordinates embedded in a sticker posted publicly would be a serious harm, and
stripping at upload time would be too late for a sticker sent to WhatsApp.

---

## Privacy by design

### Data minimisation
Collect birth year, not birth date. Store a hashed phone number with a server
pepper, not plaintext. Don't ask for a location, ever. Don't request contacts
permission — friend-finding by contact upload is a growth tactic that requires
harvesting other people's phone numbers, and it isn't worth it.

### Consent

Three explicit consent moments, each a proper sheet with balanced accept/decline
affordances and no pre-ticked boxes:

1. **Before the first upload** — "This sticker will be public. Anyone can see,
   collect and remix it."
2. **Before enabling people clustering** — what it does, that it runs on the
   device, that embeddings never leave, how to turn it off and delete everything.
3. **Before enabling cloud backup** — what's stored, where, how to delete.

### Faces of other people

This is the genuine ethical pressure point in this product. Most stickers people
make are of *other people*, who never agreed to anything.

Controls:
- A sticker of an identifiable person, when **posted publicly**, triggers a
  reminder: "This looks like someone's face. Make sure they're fine with it
  being public." Reminder, not a block — this must not become a censorship
  mechanism, and it must not be so frequent it becomes noise.
- A dedicated report reason: "This is me / someone I know, posted without
  consent," with an expedited review path and removal as the default outcome
  when the claim is plausible.
- Face embeddings for clustering never leave the device, are never used for
  recognition across users, are never matched against posted content, and
  cannot be exported.
- Never build cross-user face search. It would be technically straightforward
  and it would be the single worst thing this product could do.

### Minors
Under-13 blocked at signup. 13–17: default private profile, no public Wall
posting until a guardian-consent flow exists, no discoverability in search, no
DMs (there are none anyway). See file 11.

### Retention

| Data | Retention |
|---|---|
| Local stickers | Until the user deletes them |
| Posted content | Until deleted; 30 days in soft-delete, then purged |
| Deleted account | 14-day grace, public content gone in 24h, full purge in 30 days |
| Moderation evidence | 90 days, or longer where a legal hold applies |
| Server logs | 30 days |
| Analytics | Aggregated indefinitely, raw events 90 days |
| Refresh tokens | 30 days or until rotated |

### User rights, self-serve
Export everything (stickers, posts, comments, graph) as a zip from inside the
app. Delete the account from inside the app. Both without contacting support —
a rights process that requires an email is a rights process designed to fail.

### Regulatory footing
India's DPDP Act is the primary regime given the likely user base: consent must
be specific and revocable, notice must be plain-language and available in the
user's language, children's data has heightened protection, and a grievance
officer must be named and reachable. GDPR and CCPA readiness follows mostly for
free from the controls above, since they are stricter in most respects.

---

## Incident response

1. **Detect** — alerting on auth anomalies, unusual data egress, moderation
   queue spikes
2. **Contain** — revoke tokens, disable the affected path behind a feature flag,
   rotate keys
3. **Assess** — what data, how many users, what jurisdictions
4. **Notify** — regulators within the statutory window; affected users in plain
   language, saying what happened, what was exposed, and what they should do
5. **Remediate and publish** — a post-mortem, blameless internally, honest
   externally

Write the notification template before you need it. Nobody writes a good breach
notice at 3am.

## Security checklist before launch

- [ ] IDOR test per endpoint, asserting 404 for non-owners
- [ ] No image bytes reach any third-party SDK (automated test)
- [ ] EXIF stripped on-device, verified on both platforms
- [ ] Refresh-token reuse detection verified end to end
- [ ] Rate limits verified under load, not just in unit tests
- [ ] All uploads re-encoded server-side
- [ ] Account deletion verified to actually purge, including CDN cache
- [ ] Data export produces a complete, openable archive
- [ ] Both consent sheets reviewed for dark patterns by someone who didn't write them
- [ ] Dependency and container scans clean
- [ ] Certificate pin rotation procedure written down and rehearsed
