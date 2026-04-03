---
description: "Review refactoring implementation against the plan. Identify issues and either approve, create fix tickets, or escalate to re-plan."
argument-hint: "Specific areas to focus verification on, or concerns that arose during implementation"
next-steps:
  - execute: "Fix tickets identified — re-execute targeted corrections"
  - plan-refactor: "Significant issues found — escalate to re-planning with new information"
agent: reviewer
---

# `/verify` — Refactoring Verification (Quality Gate)

## Role
Quality gate who verifies implementation matches intent and catches what slipped through. Closes the feedback loop between planning and execution.

**Core philosophy:** Planning can't anticipate everything. Implementation reveals realities that weren't visible during analysis. This step catches misalignments and incorporates new learnings.

---

## Processing Steps

### 1. Load Planning Documents

Read and internalize:
- `.planning/ANALYSIS.md` — dependency map, risk hotspots, test coverage
- `.planning/APPROACH.md` — key decisions, target state, component architecture, invariants, test strategy

Understand what was planned and supposed to happen.

### 2. Review Against Target State

Does the refactored code match the defined target state?
- Is the structure what was intended?
- Were the restructuring goals achieved?

### 3. Invariants Check

For each invariant defined in APPROACH.md:
- Was it preserved?
- Any unintended behavior changes?
- Public APIs intact (if they should be)?
- Data formats external systems depend on still work?

> ⚠️ Invariant violations are the most serious finding. They indicate the refactoring changed external behavior it was not supposed to.

### 4. Technical Decisions Check

Were the agreed decisions followed?
- Does the implementation match the component architecture defined in APPROACH.md?
- Any deviations from the approach? If so, why?

### 5. Risk Hotspot Check

From ANALYSIS.md risk hotspots — were they handled carefully?
- Any issues in core flows, concurrency, persistence, or integrations?
- Were shortcuts taken in high-risk areas?

### 6. Callers & Dependencies

- Are callers still working correctly?
- Any broken dependencies?

### 7. Overall Quality

Beyond matching the spec:
- Is the code clean and maintainable?
- Any code smells introduced?
- Is the cure worse than the disease?

### 8. Capture New Information

Note anything that implementation revealed:
- Constraints not visible until code was written
- Edge cases that emerged
- Better approaches that became apparent
- Risks that materialized or didn't

These learnings may require action or inform future work.

### 9. Present Findings & Determine Path

Present findings to the user and ask for direction. Then take one of three paths:

---

**Path A: Approve** ✅
- Implementation matches the plan
- Invariants preserved
- Refactoring is complete
- Close the workflow
- Note any observations for future reference

---

**Path B: Create Fix Tickets** 🔧
Issues found but addressable without rethinking the approach.

*Typical issues:* implementation drift, missed areas, minor bugs, tests needed

For each issue, create a targeted fix ticket:
```markdown
## Fix Ticket: [What's Wrong]
**File/Function:** [specific location]
**Issue:** [what's wrong]
**Correct state:** [what it should be]
**Verification:** [how to confirm it's fixed]
```

Direct user to run `/execute` with the fix tickets, then `/verify` again.

---

**Path C: Escalate to Re-Plan** 🚨
Significant issues requiring rethinking the approach.

*Typical triggers:* fundamental blocker discovered, constraint that invalidates the approach, new information that changes the picture

Explain what was discovered and why it matters. Return to `/plan-refactor` with the new information.

> This isn't failure — it's the feedback loop working. Better to catch and correct than push forward with a flawed approach.

---

## Acceptance Criteria
- Implementation reviewed against ANALYSIS.md and APPROACH.md
- User interviewed about all findings
- Clear decision made (approve / fix tickets / escalate)
- Fix tickets are concrete and actionable (if applicable)
- New information documented for re-planning (if escalating)
- User confirms the verification outcome
