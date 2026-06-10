---
name: Production vs development database
description: Prod deployment uses a SEPARATE database; how to populate/fix prod data
---

# Production uses a separate database from development

The published (autoscale) deployment runs against a **different** Postgres database
than the dev environment. Confirmed by the `admin` user having different row `id`s
in dev vs prod (not just different bcrypt salts).

**Why it matters:**
- A data change made in dev (manual SQL, admin edits) does NOT appear on the
  published site. They are independent databases.
- The agent's `executeSql({environment:"production"})` is **read-only** (a replica) —
  you cannot UPDATE/INSERT prod directly.
- The dev DB is reachable via `node -e` + `pg` using `DATABASE_URL` (the code
  execution sandbox has NO `DATABASE_URL`; use bash `node -e`).

**How to apply — the only ways to change production data:**
1. **Seed code in `initializeData()`** (`server/storage.ts`) runs on every prod
   instance startup → put durable defaults/fixes there, then the user must
   **republish** for prod to pick them up.
2. The live prod app's own API (creating records through the running site).

**Patterns used here:**
- Admin password is code-controlled (no in-app change UI). `initializeData()`
  upserts the `admin` user's password every startup (`bcrypt.hash` of the literal
  in code), so changing the password = edit the literal + republish.
- One-time prod data (default mesa/table, sample test orders) is seeded guarded by
  flags in the `settings` table (`table_seeded`, `test_orders_seeded`) + an
  `if empty` check, so they seed once and do NOT reappear after the user deletes
  them. Multiple autoscale instances also won't duplicate.
