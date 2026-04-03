# Project Context
<!--
Written by /onboard. Updated rarely — only when the project itself changes significantly.
This is the stable, slow-changing context every session needs.
Linked to: HANDOFF.md (referenced for project identity)
-->

## Identity
**Project name:** [name]  
**Purpose:** [1-2 sentence description of what this project does]  
**Owner:** [who runs it / who the client is]  
**Created:** [date]  
**Current version:** [version or "pre-1.0"]

---

## Stack
**Frontend:** [framework + version]  
**Backend:** [framework + language + version]  
**Database:** [database + ORM]  
**Auth:** [approach]  
**Deployment:** [where it deploys — Vercel, Railway, self-hosted, etc.]  
**Testing:** [test runner + coverage approach]

**Full dependency list:** see `package.json` / `requirements.txt` / etc.

---

## Architecture Summary
<!--
The 20% of architecture that governs 80% of implementation decisions.
Do NOT copy-paste from PLAN.md — write the distilled version for quick orientation.
-->

[2-5 sentences describing how the system is structured. Key components, how they communicate, key constraints.]

---

## Development Workflow
**Start dev:** `[command]`  
**Run tests:** `[command]`  
**Database reset:** `[command]`  
**Key scripts:** [list from package.json / Makefile]

---

## Critical Rules — Always Follow These
<!--
Non-negotiable constraints. A model that violates these will cause real problems.
These should be short enough to memorize.
-->

1. [Rule]: [reason]
2. [Rule]: [reason]
3. [Rule]: [reason]

---

## Do NOT Touch Without Discussion
<!--
Files or areas that are known to be sensitive or require careful coordination.
-->

| Area | Why |
|------|-----|
| `src/[path]` | [reason — e.g., "client-facing API, breaking changes affect consumers"] |

---

## External Dependencies & Services
<!--
Things outside the repo that the project depends on.
-->

| Service | Purpose | Notes |
|---------|---------|-------|
| [name] | [purpose] | [how to set up / any gotchas] |

---

## Useful Context
<!--
Anything that doesn't fit above but a developer working on this should know.
-->

- [Fact]
- [Fact]
