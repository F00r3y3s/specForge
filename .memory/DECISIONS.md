# Decision Log
<!--
APPEND-ONLY. Never delete or modify existing entries.
Updated by: /remember --decision, automatically by planning commands, and /session-end.
Format: newest entries at the bottom.
Linked to: HANDOFF.md (summarized), TICKETS.md (per-ticket references)
-->

## How to Read This File

Each entry answers: **What did we decide? Why? What did we NOT choose and why? Where is it implemented?**

New sessions: scan the "Status" column. `[implemented]` means done. `[open]` means still relevant to current work.

---

## Decision Log

### [DATE TIME] — [Decision topic]

**Context:** [What problem this decision was addressing]  
**Decision:** [What was chosen]  
**Rationale:** [Why this over the alternatives]  
**Alternatives considered:**
- [Option A]: [why rejected]
- [Option B]: [why rejected]
**Trade-offs accepted:** [what we gave up]  
**Status:** [open | implemented in T# | superseded by YYYY-MM-DD entry]  
**Decided by:** [user-directed | model-proposed + user-confirmed | model-autonomous]

---

<!--
EXAMPLE ENTRIES — delete these when real decisions are added:

### 2026-04-01 14:32 — Database: PostgreSQL vs SQLite

**Context:** The scraper worker and Next.js API server write concurrently. SQLite's single-writer model was causing lock timeouts during load testing.
**Decision:** PostgreSQL via Prisma ORM.
**Rationale:** Native concurrent writes, better production story, team already familiar with Postgres.
**Alternatives considered:**
- SQLite with WAL mode: rejected — still single-writer, hit limits at ~50 concurrent scrapes
- MongoDB: rejected — relational data model fits better with Prisma/SQL
**Trade-offs accepted:** Slightly more complex local dev setup (Docker for Postgres).
**Status:** Implemented in T1 (schema migration).
**Decided by:** user-directed.

### 2026-04-01 15:01 — Auth: JWT vs session cookies

**Context:** User needs to access from multiple devices (browser + mobile) without re-authenticating.
**Decision:** JWT with 24h expiry + refresh token rotation.
**Rationale:** Stateless auth works across devices without shared session store. Refresh rotation provides security without friction.
**Alternatives considered:**
- Session cookies: rejected — server-side session store adds infrastructure complexity
- OAuth only: rejected — over-engineered for current single-user scope
**Trade-offs accepted:** Token revocation requires refresh token invalidation (not instant).
**Status:** Implemented in T3.
**Decided by:** model-proposed + user-confirmed.

-->
