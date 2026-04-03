# Session History
<!--
Append-only log of every session. Written by /session-end.
Provides an audit trail of what happened and when.
For context on a specific session, see HANDOFF.md (most recent) or the session entry below.
-->

## Format

Each session entry:
- When it happened
- Which model/agent ran it
- What was accomplished
- What decisions were made
- What was left open

---

## Sessions

<!--
TEMPLATE for new entries (appended by /session-end):

### Session N — [ISO timestamp]
**Duration:** [X minutes]
**Model/Agent:** [Claude Sonnet 4.6 | Codex | etc.]
**Mode:** [plan | refactor | agile]
**Phase at start:** [phase]
**Phase at end:** [phase]

**Accomplished:**
- [Ticket or step]: [outcome]
- [Ticket or step]: [outcome]

**Decisions made:**
- [Decision]: [choice] (→ DECISIONS.md [date])

**Learnings added to KNOWLEDGE.md:**
- [fact]

**Left open:**
- [what wasn't completed]
- [open decisions needing user input]

**Handoff written:** ✅ / ❌ (if ❌, reason: [reason])
**HANDOFF.md updated:** ✅
-->

<!-- Session entries will appear below this line -->
