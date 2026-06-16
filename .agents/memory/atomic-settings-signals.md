---
name: Atomic settings writes for concurrent signals
description: When a settings JSON-map key must survive concurrent add/clear (e.g. waiter calls), use SQL-level atomic jsonb merge instead of read-modify-write.
---

The app stores several maps as JSON text in the `settings` table and mutates them
read-modify-write (get → mutate object → set). That is non-atomic and the last
writer wins — acceptable for low-stakes maps (stock, extras, push subs).

**Rule:** For a key that represents a live signal where a lost write is
user-visible (a customer pressing "Chamar atendente" while staff clears another
table), do NOT read-modify-write. Mutate atomically in a single SQL statement by
casting the TEXT column to `jsonb`:
- add/merge: `INSERT ... ON CONFLICT DO UPDATE SET value = (COALESCE(value::jsonb,'{}') || EXCLUDED.value::jsonb)::text`
- remove key: `UPDATE ... SET value = (COALESCE(value::jsonb,'{}') - $1)::text`

**Why:** A concurrent clear + add on the same JSON blob could drop a just-placed
waiter call (race flagged in review). Per-statement row locking removes the race
without needing a dedicated table.

**How to apply:** Reach for this whenever adding a new settings-map signal that
clients can write while admin clears. Keep the simple read-modify-write only for
maps where an occasional lost update is harmless.
