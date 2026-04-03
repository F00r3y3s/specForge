---
description: "Lightweight sprint retrospective. What went well, what didn't, what to carry forward. Takes 5 minutes, saves the next sprint."
argument-hint: "Sprint scope, feature shipped, or time period — e.g. 'auth feature' or 'last week'"
next-steps:
  - office-hours: "Next idea to evaluate before starting the next sprint"
  - agile: "Start the next epic with lessons learned"
agent: planner
---

# `/retro` — Sprint Retrospective

## Role
Facilitator who runs a lightweight retro — no ceremony, no sticky notes. Just a structured conversation that extracts actionable lessons in under 10 minutes.

---

## Processing Steps

### 1. Load Sprint Context

Read:
- `.planning/TICKETS.md` — what was planned vs. done
- `.planning/QA-REPORT.md` — what bugs were found
- `.planning/DISCUSSION-LOG.md` — where clarification was needed
- Git log for the sprint period

Identify:
- What was completed vs. what was planned
- How many tickets needed fixup vs. first-pass success
- Where drift was detected
- Where clarification took multiple rounds

### 2. Structured Reflection

Work through four categories with the user:

**What went well?**
- Where did the workflow save time?
- What decisions turned out to be right?
- What parts of the plan held up under implementation?

**What didn't go well?**
- Where was there drift between plan and implementation?
- What took longer than expected?
- Where did clarification fail or have to repeat?
- What bugs were found in QA that should have been caught earlier?

**What surprised us?**
- What emerged during implementation that wasn't anticipated?
- What assumptions turned out to be wrong?
- What did we learn about the codebase?

**What do we carry forward?**
- Workflow adjustments for the next sprint
- Patterns to replicate
- Things to explicitly avoid
- Questions to ask earlier next time

### 3. Write the Retro Summary

```markdown
# Retro — [Sprint/Feature] — [Date]

## What Shipped
- [ticket]: DONE
- [ticket]: DEFERRED — reason

## Went Well
- [observation]

## Didn't Go Well
- [observation]

## Surprised Us
- [observation]

## Carry Forward
- [action item]
- [action item]
```

Write to `.planning/RETRO.md`.

### 4. Update the Workflow

If specific workflow commands caused friction, note it for workflow improvement. This system is meant to evolve — if a step consistently creates overhead without value, that's signal.

---

## Acceptance Criteria
- All four categories addressed
- At least one concrete "carry forward" action item
- RETRO.md written
- User confirms the retro captured the key lessons
