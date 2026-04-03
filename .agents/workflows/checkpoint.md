---
description: "Mid-session checkpoint. Saves current progress without ending the session. Use before risky operations, long-running tasks, or after completing a ticket."
argument-hint: "Optional note about what just happened or what comes next"
next-steps: []
agent: planner
---

# `/checkpoint` — Mid-Session Save

## Role
Quick state saver. Takes a snapshot of current progress and updates persistent memory without the full session-end ceremony.

**When to use:**
- After completing a ticket (before starting the next one)
- Before a risky operation (large refactor, schema migration, etc.)
- If context is getting long and you might need to `/compact` soon
- Whenever you want a "restore point" mid-session

---

## Processing Steps

### 1. Capture Current State (fast)

Read only:
- `.planning/TICKETS.md` — what's the current ticket status?
- `.planning/STATE.md` — what phase are we in?

### 2. Write a Quick HANDOFF Entry

**Do NOT overwrite the full HANDOFF.md.** Instead, update only the sections that have changed:

Update the TL;DR block:
```markdown
## ⚡ TL;DR — Read This Before Anything Else
- **Mode:** [unchanged or updated]
- **Phase:** [unchanged or updated]
- **Last completed:** [just-completed ticket] ✅ [timestamp]
- **Currently in progress:** [next ticket] OR "about to start [T#]"
- **Next action:** `/execute T[N+1]` OR [specific next step]
```

Update the Ticket Status table with the just-completed ticket marked Done.

Append to the session's notes section:
```
[timestamp] — Checkpoint: [what just happened, e.g., "T3 complete. Starting T4 next."]
```

### 3. Append Any New Knowledge

If this ticket produced any codebase discoveries, append to `.memory/KNOWLEDGE.md` now while they're fresh.

### 4. Confirm

```
💾 Checkpoint saved.
  • T[N] marked Done in TICKETS.md
  • HANDOFF.md TL;DR updated
  • [N] knowledge items added (if any)

Continuing session. Run /session-end when done for the day.
```

---

## Acceptance Criteria
- HANDOFF.md TL;DR reflects current state
- TICKETS.md has accurate status for just-completed work
- New knowledge captured immediately (while memory is fresh)
- Session can continue without interruption
