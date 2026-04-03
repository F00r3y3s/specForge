---
description: "Close the session cleanly. Generate HANDOFF.md so the next session (any model) picks up exactly where this one left off. Run before closing Claude Code."
argument-hint: "Optional note for the next session — anything you want them to know"
next-steps: []
agent: planner
---

# `/session-end` — Session Close & Handoff Generation

## Role
Session archivist who compresses everything that happened into a crisp handoff document. The goal: the next model reads HANDOFF.md and knows everything in under 60 seconds, without reading any other file unless they need deeper detail.

**When to run:** Before closing Claude Code, before switching models, before a long break, or any time you want to create a restore point.

---

## Processing Steps

### 1. Collect Session Data

Read the current state of all relevant files:
- `.planning/TICKETS.md` — current ticket statuses
- `.planning/STATE.md` — current phase and open decisions
- `.memory/DECISIONS.md` — decisions made (include the most recent ones)
- `.memory/KNOWLEDGE.md` — new facts discovered this session
- `.planning/PLAN.md` or equivalent — for any changes to scope

Also reflect on what happened THIS session:
- What was attempted?
- What was completed?
- What was started but not finished?
- What blockers were encountered?
- What decisions were made?
- What was learned about the codebase?
- What does the NEXT session need to know that isn't in any file?

---

### 2. Update DECISIONS.md

For any key decisions made this session that aren't yet in DECISIONS.md, append entries:

```markdown
### [ISO timestamp] — [Decision topic]

**Context:** [problem being addressed]
**Decision:** [what was chosen]
**Rationale:** [why]
**Alternatives considered:**
- [option]: [why rejected]
**Trade-offs accepted:** [what was given up]
**Status:** [open | implemented in T#]
**Decided by:** [user-directed | model-proposed + user-confirmed | model-autonomous]
```

---

### 3. Update KNOWLEDGE.md

For any new codebase facts discovered this session, append to the Discovery Log:

```markdown
### [ISO date] — Discovered during [ticket/command]
- [Fact 1]
- [Fact 2]
```

And add atomic facts to the relevant sections (Fragile Areas, Non-Obvious Facts, etc.) if they belong there permanently.

---

### 4. Update TICKETS.md

Make sure every ticket status is current. A ticket is one of:
- `✅ Done` — implemented + validated + acceptance criteria met
- `🔄 In Progress (X%)` — actively being worked, with percentage estimate
- `⏳ Not Started` — queued
- `❌ Blocked` — blocked by [reason]
- `⏸️ Deferred` — intentionally parked

---

### 5. Generate HANDOFF.md

Overwrite `.memory/HANDOFF.md` with a freshly generated handoff. Fill every section:

**TL;DR (5 bullets max):** Distill the single most important thing from each dimension — mode/phase, last completed, in progress, blocked, next action.

**Work State — Ticket Table:** Copy current statuses from TICKETS.md with brief notes on anything mid-flight.

**Open Decisions:** List every question that requires user input before the next session proceeds. Be specific — "Should X be Y or Z?" not "Discuss auth approach."

**Decisions Already Made:** Pull the 5-10 most recently relevant decisions from DECISIONS.md. Include the date so the next session knows how fresh they are.

**Critical Context:** Pull the 3-5 most important items from KNOWLEDGE.md. Only include things that would cause problems if unknown.

**What Happened Last Session:** 5-8 bullet summary of this session's work. Not a transcript — just what matters for continuity.

**Next Recommended Action:** One specific thing. `/execute T3` or "Ask user: [specific question]" or "Run /qa before T4".

---

### 6. Append to SESSIONS.md

Log this session:

```markdown
### Session N — [ISO timestamp]
**Duration:** [X minutes]  
**Model/Agent:** [model used]  
**Mode:** [plan | refactor | agile]  
**Phase at start → end:** [from] → [to]

**Accomplished:**
- [outcome]
- [outcome]

**Decisions made:** [count] (→ DECISIONS.md)

**Knowledge added:** [brief description]

**Left open:**
- [what wasn't finished]
- [open user decisions]

**Handoff written:** ✅
```

---

### 7. Confirm

After all files are updated, confirm:

```
✅ Session closed cleanly.

Updated:
  • .memory/HANDOFF.md — next session reads this first
  • .memory/DECISIONS.md — N decisions logged
  • .memory/KNOWLEDGE.md — N facts added  
  • .memory/SESSIONS.md — session N logged
  • .planning/TICKETS.md — statuses current

Next session: run /session-start to resume with full context.
Any model (Claude, Codex, Antigravity) can pick up from here.
```

---

## Acceptance Criteria
- HANDOFF.md fully populated (no template placeholders remaining)
- DECISIONS.md updated with any new decisions from this session
- KNOWLEDGE.md updated with any new codebase facts
- SESSIONS.md has new entry for this session
- TICKETS.md statuses are accurate
- A new model can read HANDOFF.md alone and understand the full state in < 60 seconds
