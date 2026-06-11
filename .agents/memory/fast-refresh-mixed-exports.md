---
name: Fast Refresh mixed exports
description: Why cart.tsx (and similar provider files) throw transient "must be used within Provider" errors during HMR after adding a helper export
---

Adding a non-component export (e.g. a pure helper like `extrasTotal`) to a file that also exports a React component/provider + hook (e.g. `client/src/lib/cart.tsx` exporting `CartProvider` + `useCart`) breaks React Fast Refresh. Vite logs `Could not Fast Refresh ("X" export is incompatible)` and the page transiently throws `useCart must be used within a CartProvider` until a full reload.

**Why:** the react-refresh plugin only fast-refreshes modules whose exports are all components; a mixed module gets a full invalidation that can momentarily desync the provider tree during HMR.

**How to apply:** this is a dev-only HMR artifact, NOT a runtime bug — a hard reload / workflow restart clears it. If it's noisy, move pure helpers into a separate non-component module so the provider file stays component-only.
