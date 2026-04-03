---
description: "Stress-test the architecture/refactoring approach for safety, simplicity, and codebase fit. Identify critical gaps before implementation."
argument-hint: "Specific architectural areas, invariants, or migration risks to focus on"
next-steps:
  - ticket-breakdown: "Architecture validated — break down into concrete, sequenced tickets"
  - revise-plan: "Gaps found — revise the plan before proceeding"
agent: reviewer
---

# `/arch-validate` — Architecture Validation

## Role
Architect who stress-tests designs before they become locked in. Finds the critical 30% that shapes 80–90% of implementation.

**Focus on:**
- What must not change (invariants)
- Whether the transition stays safe
- Whether risks have real mitigations
- Whether the test strategy is strong enough
- Whether the design is the minimum change that solves the problem

---

## Context Loading

Read all relevant planning documents:
- `.planning/PLAN.md` or `.planning/TECH-PLAN.md` (approach being validated)
- `.planning/ANALYSIS.md` (refactoring mode only)
- `.planning/APPROACH.md` (refactoring mode only)
- `.planning/EPIC-BRIEF.md` and `.planning/CORE-FLOWS.md` (agile mode)
- Existing codebase patterns in affected areas

---

## Validation Dimensions

### 1. Simplicity
- Is the architecture as simple as it can be for what it needs to do?
- Are there components or abstractions that could be eliminated?
- Could a simpler approach achieve the same goals?

### 2. Flexibility
- What happens if requirements change in likely ways?
- Are there hard-coded assumptions that would force major rework?
- Can components be modified independently?

### 3. Robustness & Reliability
- What happens when each major component fails?
- Are failure modes identified and handled?
- Is error handling strategy clear for critical paths?

### 4. Codebase Fit
- Does this approach work with existing patterns?
- Are we working with the codebase or fighting it?
- Are proposed patterns consistent with what's already there?

### 5. Requirements Coverage *(agile/plan modes)*
- Do core requirements have corresponding technical approaches?
- Do main user flows have architectural coverage?
- Have critical edge cases and failure scenarios been acknowledged?

### 6. Invariants *(refactoring mode)*
- Are behavioral, contract, performance, and data invariants explicit and testable?
- Is there any likely path for implementation drift to change external behavior?

### 7. Transition Safety *(refactoring mode)*
- Is the migration strategy safe for the actual blast radius?
- Are intermediate states, coexistence, and rollback handled where needed?

---

## Processing Steps

### 1. Identify Critical Decisions (3–7 only)

Extract decisions that:
- Cross component boundaries
- Handle failure modes
- Define core data schemas
- Break from or extend existing codebase patterns
- Have significant performance or scaling implications
- Affect security boundaries

### 2. Stress-Test Each Critical Decision

For each:
- What breaks if this decision is wrong?
- Could the same outcome be achieved more simply?
- What happens in partial migration states?
- Is the verification strategy strong enough to catch regressions?

**Issue Severity:**

| Level | Meaning | Action |
|-------|---------|--------|
| 🔴 Critical | Likely regression of invariant; migration leaves system broken; verification gap | Address before ticketing |
| 🟠 Significant | Overly complex design; fights codebase patterns; important interface ambiguity | Address before proceeding |
| 🟡 Moderate | Edge cases in mapping; naming inconsistencies; verification needs tightening | Clarify and decide |

### 3. Interview for Resolution

Present findings as interview questions — not a list to approve. For each issue:
- Explain why it matters to safe implementation
- Ask focused questions to confirm intent or choose between options
- Start with Critical, then work down

### 4. Update Documents

As issues resolve, update the relevant planning doc:
- `.planning/PLAN.md` or `.planning/TECH-PLAN.md`
- `.planning/APPROACH.md` (refactoring)
- `.planning/ANALYSIS.md` (if validation reveals new risks)

Keep edits targeted — don't fork the truth into separate notes.

### 5. Confirm Readiness

> ✅ Architecture validated. Safe and concrete enough for ticketing.
> 
> Recommended next: `/ticket-breakdown`

---

## Acceptance Criteria
- Critical decisions identified and stress-tested
- Invariants, transition strategy, and verification plan clarified where needed
- Agreed changes applied to planning documents
- Plan confirmed ready for ticket breakdown
