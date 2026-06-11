---
name: JSON body limit for image uploads
description: Why base64 image upload routes 413 even with an inline express.json limit, and the two things that must both be right
---

A global `express.json()` middleware (in `server/index.ts`) runs before route-level inline `express.json({ limit })` parsers. Once the global parser consumes the body, the inline limit is a no-op — so a route's inline `limit: "16mb"` is silently capped by the global parser's limit (default **100kb**). Symptom: phone-photo uploads fail with HTTP 413 `request entity too large` even for small (~500KB) images.

**Why:** express body parsers skip if the body was already parsed; the first one wins. The global parser had no `limit` set, so it defaulted to 100kb for every route it touched.

**How to apply:** the global json middleware must **skip** any large-upload path (it already does for `/api/admin/upload`; the phone-upload path `/api/upload-session/:id/image` was added). Then set the route's inline limit to ~16mb. Base64 inflates bytes by ~33%, so to accept a 10MB raw image the JSON limit must be ≥ ~14MB — 12mb is NOT enough. Also: the base64 data-URL regex must accept the phone's format — iPhones can send `image/heic`/`heif`, so include those (and bmp) or valid photos get rejected with a 400.
