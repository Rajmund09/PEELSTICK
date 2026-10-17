# Runbook: Moderation Escalation Protocol & Abuse Handling

- **Owner:** Trust & Safety Lead
- **Applies to:** Public Wall postings, User Reports, Layer 1 Automated Scans, Reviewer Queue

---

## Escalation Matrix

| Abuse Category | Classification | Automated Action | Review SLA | Escalation Target |
|---|---|---|---|---|
| **CSAM / CSAE** | Critical (A1) | Immediate block, hash preservation, account lockdown | Instant (< 5m) | NCMEC / Law Enforcement Liaison |
| **Non-Consensual Intimate Imagery (NCII)** | Critical (A2) | Instant takedown, hash preservation | < 15 mins | Legal & Trust Lead |
| **Targeted Harassment ("This is me")** | High (A3) | Content hidden pending review, rate limits lowered | < 1 hour | Senior T&S Reviewer |
| **Hate Speech / Slurs / Extremist** | High (A5) | Queued in review, hidden from feeds | < 2 hours | Moderation Team |
| **Copyright / Trademark** | Medium (A9) | Standard DMCA notice intake | < 24 hours | Legal Operations |

---

## Emergency Takedown Procedure

1. **CSAM Incident:**
   - Run perceptual hash verification.
   - Do NOT view, duplicate, or export raw unencrypted images.
   - Immediately report file hash and metadata to NCMEC CyberTipline via established API credentials.
   - Purge Cloudflare CDN edge cache:
     ```bash
     curl -X POST "https://api.cloudflare.com/client/v4/zones/{ZONE_ID}/purge_cache" \
          -H "Authorization: Bearer {TOKEN}" \
          -d '{"files":["https://cdn.peelstick.app/stickers/{STICKER_ID}.webp"]}'
     ```
   - Permanently ban author account and flag device fingerprint.

2. **Harassment & Expedited "This is Me" Reports:**
   - Any report flagged with "Someone made a sticker of me without my consent" is prioritized to the top of the queue.
   - If face match confirmed with reporter ID, take down immediately and add image hash to internal rejection database.

3. **Reviewer Wellbeing Rules:**
   - Reviewers assigned to Tier 1 queues (nudity, graphic violence) are strictly limited to maximum 4 consecutive hours per shift.
   - Previews in reviewer UI are blurred by default with hover-to-reveal.
