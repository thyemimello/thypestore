---
name: Stock tracking & web push
description: How per-product stock and web push are persisted/triggered, and the deliberate non-atomic tradeoff.
---

- Stock is opt-in per product: a product is "tracked" only if it has an entry in settings key `product_stock` ({[id]:{quantity,lowStockThreshold}}). Reattached onto products in the get* methods as `quantity`/`lowStockThreshold` (null = not tracked), same way extras/hidden are reattached.
- Stock auto-decrements in POST /api/orders (clamped at 0). A low-stock push fires only when an order *crosses* the threshold (before > threshold >= after) or hits 0 — not on every dip — to avoid spam.
- Order creation never fails if the stock/push step throws (wrapped in try/catch): a customer order must not be blocked by inventory bookkeeping. This means inventory can silently desync in rare failures — by design.
- Web push: VAPID keys are generated at startup via `web-push` and stored in settings (`vapid_public_key`/`vapid_private_key`); push subscriptions live in settings key `push_subscriptions`. The env-secrets tooling can't set secrets directly, so settings is the persistence home. Public key served at GET /api/push/vapid-public-key; subscribe/unsubscribe require admin.
- PWA: `client/public/manifest.webmanifest` + `client/public/sw.js` (push + notificationclick handlers), service worker registered in `client/src/main.tsx`. Vite serves client/public at site root, so /sw.js and /manifest.webmanifest resolve.

**Why (non-atomic tradeoff):** all settings-backed maps (extras, hidden, stock, subscriptions) use read-JSON → mutate → write-JSON without locking/CAS. Architect flagged the race (concurrent orders could lose a decrement). Kept anyway because it matches the established codebase pattern and a single café's order concurrency makes the window negligible. **How to apply:** if this app ever scales to high concurrent order volume, migrate stock to a per-product row with `UPDATE ... SET qty = GREATEST(0, qty - $n)` in a transaction before trusting the counts.
