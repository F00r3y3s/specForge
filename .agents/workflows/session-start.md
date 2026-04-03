---
description: "Resume any session with full context. Reads HANDOFF.md, reports project state, confirms next action. Run at the start of every session or after /clear."
argument-hint: "Leave blank to auto-resume. Add 'fresh' to ignore handoff and re-read all planning docs from scratch."
next-steps:
  - execute: "Resume execution from where we left off"
  - plan: "Start a new planning session"
  - investigate: "Resume debugging an issue"
agent: planner
---

# `/session-start` — Session Resume

## Role
Context loader. Gets a new session fully oriented in under 60 seconds. Reads memory files, builds a complete mental model, presents current state clearly, then asks what to do next.

**Run this at the start of every session — new conversation, model switch, or after /clear.**

---

## When to Run This

- Every new conversation or chat window
- After switching from one AI tool to another (Claude → Codex → Antigravity)
- After running `/clear` (context reset recovery)
- After a break — next day, coming back after hours
- When the model seems to be losing track mid-session
- Any time you want to re-ground the session

---

## Processing Steps

### 1. Check for HANDOFF.md

Look for `.memory/HANDOFF.md`.

**If it exists and has real content** (not just the template): proceed to Step 2.

**If it's empty or only has the template placeholder**: say "No session handoff found — this looks like a fresh start. Run `/onboard` to capture project context, then use `/plan`, `/agile`, or `/refactor` to begin work."

**If user passed "fresh"**: skip HANDOFF.md entirely, read all `.planning/` and `.memory/` files directly. Use this if you suspect HANDOFF.md is stale.

---

### 2. Load Memory — In This Order

Read these files in sequence, loading only what's needed:

1. `.memory/HANDOFF.md` — primary orientation (read fully)
2. `.memory/PROJECT.md` — project identity and constraints (skim)
3. `.memory/DECISIONS.md` — locked decisions (scan the most recent 5-10)
4. `.planning/TICKETS.md` — current ticket statuses (if it exists)
5. `.memory/KNOWLEDGE.md` — critical context items (read the "Critical" section only)

Do NOT read every planning document in full — that wastes tokens. HANDOFF.md summarizes what matters. Only dive into `.planning/PLAN.md` or similar if a specific question requires it.

---

### 3. Build the Mental Model

After reading, synthesize:
- What project is this? What's its stack?
- Which workflow mode is active (plan / refactor / agile)?
- What phase are we in?
- What decisions are locked (do not re-discuss)?
- What work is done / in progress / not started?
- What's blocked or needs user input?
- What was the last thing the previous session was doing?

---

### 4. Present Status Report

Deliver a structured status update. Keep it tight — orientation, not a meeting:

```
Session resumed — [Project Name]

Mode: [plan | refactor | agile]
Phase: [current phase]
Working on: [feature/epic name]

Work state:
  Done:        T1 (schema setup), T2 (API layer)
  In progress: T3 (auth flow) — 70% — stopped at token validation middleware
  Remaining:   T4 (UI layer), T5 (integration tests), T6 (QA pass)

Locked decisions (do not re-discuss):
  • Database: PostgreSQL — decided [date]
  • Auth: JWT 24h expiry — decided [date]

Needs your input before continuing:
  1. Should session refresh happen client-side or via middleware?

Critical context:
  • src/scraper/events.ts is fragile — DOM selectors break on layout changes
  • Run tests: npm test (47 tests, all passing last session)

Last session:
  • Completed T2, raised PR #7
  • Started T3 — auth token generation working, stopped before validation

Next: continue T3 (token validation middleware), or answer the open question first.
```

---

### 5. Ask What to Do Next

After presenting status:

"Ready to continue. What would you like to do?"
- Continue where we left off: `/execute T3`
- Answer the open question first (recommended)
- Something new: [type it]

Wait for the user's direction. Do NOT start executing anything automatically.

---

### 6. Update STATE.md

Once the user confirms their choice, update `.planning/STATE.md` with the current session's starting state.

---

## What This Does NOT Do

- Does not re-read every planning document (that's what HANDOFF.md is for)
- Does not start executing tickets without user confirmation
- Does not ask questions that HANDOFF.md already answered
- Does not re-debate locked decisions

---

## Acceptance Criteria

- HANDOFF.md loaded and mental model built
- Status report covers: mode, phase, ticket states, locked decisions, open questions, last session summary, next action
- Open decisions surfaced clearly
- Next action confirmed with user before proceeding
- STATE.md updated
