# Codebase Knowledge Base
<!--
Updated as discoveries are made during implementation, debugging, and exploration.
Written by: /remember --knowledge, /investigate, and /execute (post-ticket learnings).
Linked to: HANDOFF.md (critical items surfaced), DECISIONS.md (decisions informed by these facts)

PURPOSE: Accumulates facts that are NOT obvious from reading the codebase cold.
A new session reading this should not have to re-discover things the previous session learned.
-->

## Architecture & Patterns

### Confirmed Patterns (Use These)
<!--
Patterns that are actively in use and must be followed for consistency.
Each entry: pattern description + where to see it in action.
-->

- **[Pattern name]:** [Description] — Example: `src/[path]`
- **[Pattern name]:** [Description] — Example: `src/[path]`

### Anti-Patterns Found (Avoid These)
<!--
Things that look reasonable but are wrong for this codebase.
Each entry: what NOT to do + why + what to do instead.
-->

- **Don't:** [what to avoid] — **Instead:** [what to do] — Reason: [why]

---

## Fragile Areas
<!--
Parts of the codebase that require extra care.
Each entry: location, what makes it fragile, which ticket (if any) will address it.
-->

| Area | File/Path | Why Fragile | Status |
|------|-----------|-------------|--------|
| [name] | `src/[path]` | [reason] | T7 will fix / known issue / no fix planned |

---

## Non-Obvious Facts
<!--
Things you'd only know from having worked in this codebase.
Each entry is a single atomic fact with context.
-->

- **[Topic]:** [Fact] — [Why it matters / when it applies]
- **[Topic]:** [Fact]

---

## Test Infrastructure
<!--
How tests work in this project — commands, where things are, known issues.
-->

**Run tests:** `[command]`  
**Test count:** [N] tests as of [date]  
**Known flaky tests:** [list or "none"]  
**Coverage:** [level or "not tracked"]  
**Integration tests:** [how to run / "none yet"]

---

## Environment & Configuration
<!--
What needs to be set up, where config lives, non-obvious env dependencies.
-->

**Dev start:** `[command]`  
**Key env vars:** [from .env.example — don't list values, just names]  
**External dependencies:** [anything that needs to be running — Docker, Redis, etc.]

---

## Dependency Notes
<!--
Things learned about external libraries in use — gotchas, versions, deprecated patterns.
Add "use context7" to planning prompts for any library listed here to get live docs.
-->

| Library | Version | Notes |
|---------|---------|-------|
| [name] | [version] | [any gotchas or patterns specific to how this project uses it] |

---

## Discovery Log
<!--
Timestamped log of when facts were discovered and in what context.
Append new discoveries here, don't edit existing entries.
-->

### [DATE] — Discovered during [ticket/command]
- [Fact 1]
- [Fact 2]

<!--
EXAMPLE:
### 2026-04-01 — Discovered during T3 (auth flow implementation)
- The LinkedIn URL normalization in src/utils/url.ts also handles /pub/ variants — not documented anywhere
- Session timeout of 30 min is configured in src/config/index.ts:SESSION_TIMEOUT — not in .env
- The test for auth uses a hardcoded test token — tests will break if JWT_SECRET changes

### 2026-04-01 — Discovered during /investigate (race condition bug)
- Worker process and Next.js SSE endpoint both write to the same .sock file on startup — this causes a race condition if both start simultaneously
- Fix: worker must always be started first; Next.js waits for socket to exist before connecting
-->
