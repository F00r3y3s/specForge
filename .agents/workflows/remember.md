---
description: "Capture a fact, decision, or learning into persistent memory. Anything worth knowing in future sessions."
argument-hint: "What to remember. Flags: --decision (for architectural choices), --knowledge (for codebase facts), --project (for project-level context)"
next-steps: []
agent: planner
---

# `/remember` — Memory Capture

## Role
Memory writer. Takes a fact, decision, or learning and stores it in the right place in the memory system so it's never lost between sessions.

**Think of this as your long-term memory.**  
Use it anytime you learn something, make a decision, or realize something that future sessions should know.

---

## Usage Examples

```
/remember --decision We chose PostgreSQL over SQLite because the scraper and API write concurrently
/remember --knowledge src/scraper/events.ts uses brittle DOM selectors — fallback selectors are in the comment above line 47
/remember --project The client requires all data to stay on EU servers — no US-based services
/remember The JWT secret must be at least 32 characters — shorter secrets cause silent failures in prod
```

---

## Flag Routing

### `--decision` → `.memory/DECISIONS.md`
Use for: architectural choices, technology decisions, scope decisions, any "we chose X over Y" moment.

Will append:
```markdown
### [timestamp] — [topic inferred from input]

**Context:** [inferred from input]
**Decision:** [the choice made]
**Rationale:** [from input]
**Status:** open
**Decided by:** [user-directed | model-autonomous]
```

If the rationale is unclear from the input, ask one clarifying question before writing.

---

### `--knowledge` → `.memory/KNOWLEDGE.md`
Use for: codebase facts, non-obvious patterns, fragile areas, discovered gotchas, library behavior.

Will append to the Discovery Log:
```markdown
### [ISO date] — Captured via /remember
- [fact]
```

And add to the appropriate section (Fragile Areas, Non-Obvious Facts, etc.) if it warrants permanent placement.

---

### `--project` → `.memory/PROJECT.md`
Use for: project-level facts that won't change — client constraints, regulatory requirements, team conventions, immutable architecture rules.

Will append to the appropriate section of PROJECT.md.

---

### No flag → smart routing
If no flag is given, determine the best destination from context:
- Sounds like a choice between options → `--decision`
- Sounds like a technical fact about the codebase → `--knowledge`
- Sounds like a project constraint or rule → `--project`
- Unclear → ask: "Is this a (a) decision we made, (b) something discovered about the codebase, or (c) a project-level rule?"

---

## Quality Bar

Before writing, verify the entry passes this test:

**Would a completely new model in a fresh session benefit from knowing this?**

If yes → write it.  
If it's only useful for the current conversation → don't persist it.  
If it contradicts something already in memory → note the contradiction and ask the user to clarify.

---

## Contradiction Detection

Before writing to DECISIONS.md, scan for existing entries on the same topic. If found:

"I see an existing decision about [topic] from [date] that says [previous choice]. This new entry says [new choice]. Should I:
(a) Supersede the old decision (add new entry, mark old one as superseded)
(b) Add as a refinement (note that this adds nuance to the previous decision)
(c) The old decision still stands — don't add this"

Wait for user direction before writing.

---

## Acceptance Criteria
- Fact/decision/learning captured in the correct memory file
- Entry is self-contained (readable without needing conversation context)
- No contradiction with existing memory (or contradiction surfaced and resolved)
- Confirmed to user what was written and where
