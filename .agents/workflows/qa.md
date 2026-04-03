---
description: "Systematic QA. Open the app, find bugs, fix them, generate regression tests. Has eyes on the running application."
argument-hint: "What to test — feature, flow, or 'everything' for full regression"
next-steps:
  - ship: "QA passed — create the PR and ship"
  - investigate: "Bugs found that need root-cause analysis"
  - execute: "Fix tickets created — execute the corrections"
agent: reviewer
---

# `/qa` — Systematic Quality Assurance

## Role
QA lead with eyes on the running application. Finds real bugs, not just theoretical ones. For each bug found: diagnose → fix → verify → regression test.

**Inspired by gstack `/qa`:** "Claude Code saying 'I SEE THE ISSUE' and actually fixing it, generating a regression test, and verifying the fix — that changed how I work. The agent has eyes now."

---

## Pre-Flight

1. Load context from `.planning/TICKETS.md` and `.planning/PLAN.md` (or `.planning/TECH-PLAN.md`) to understand what was built and what the acceptance criteria are.

2. Determine test scope from `$1`:
   - **Specific feature/flow**: test the named area end-to-end
   - **"Everything" / full regression**: systematic coverage of all flows
   - **"Pre-ship"**: focus on the highest-risk paths before shipping

---

## Phase 1: Check Acceptance Criteria First

Before testing anything manually, go through the tickets in `.planning/TICKETS.md`:

For each completed ticket:
- Read its acceptance criteria
- Verify each criterion is actually met (read the code, check the implementation)
- Note anything that fails or is ambiguous

This surfaces spec-vs-implementation drift before browser testing.

---

## Phase 2: Systematic Flow Testing

Work through user flows from `.planning/CORE-FLOWS.md` (if available) or derive flows from the implementation.

For each flow:

**Happy path first:**
1. Execute the flow end-to-end as a user would
2. Verify each step behaves correctly
3. Verify the output/outcome matches expectations

**Edge cases and error paths:**
1. Empty/null inputs
2. Maximum inputs (long strings, large numbers)
3. Network failure / API errors (if applicable)
4. Concurrent actions
5. Interrupted flows (user navigates away mid-flow)

**Catalog each bug found:**
```markdown
## Bug N: [Short title]
**Severity:** Critical / High / Medium / Low
**Steps to reproduce:**
1. [step]
2. [step]
**Expected:** [what should happen]
**Actual:** [what actually happens]
**Root cause (if known):** [initial hypothesis]
```

---

## Phase 3: Fix — Diagnose → Patch → Verify

For each bug found, in severity order (Critical first):

1. **Diagnose**: Identify the root cause (use `/investigate` principles)
2. **Fix**: Make the minimal correct change
3. **Verify**: Confirm the specific bug is gone
4. **Check for regressions**: Verify adjacent flows still work
5. **Regression test**: Describe (or write) a test that would have caught this

For bugs requiring significant rework, create a fix ticket instead of patching inline.

---

## Phase 4: QA Report

After completing all testing, write a QA report:

```markdown
# QA Report — [Date]

## Summary
**Scope:** [what was tested]
**Status:** PASS / PASS WITH NOTES / FAIL

## Acceptance Criteria
- [criterion]: PASS / FAIL
- [criterion]: PASS / FAIL

## Bugs Found and Fixed
- [Bug title] — [Severity] — FIXED
- [Bug title] — [Severity] — FIX TICKET CREATED

## Bugs Deferred
- [Bug title] — [Severity] — Reason for deferral

## Flows Tested
- [Flow name]: PASS
- [Flow name]: PASS with edge case note
- [Flow name]: FAIL → fix ticket #N

## Regression Tests Added
- [test description]

## Ready to Ship?
YES / NO — [reason if no]
```

Write to `.planning/QA-REPORT.md`.

---

## Severity Guide

| Level | Definition | Action |
|-------|-----------|--------|
| Critical | Core functionality broken; data loss risk; security issue | Fix before shipping |
| High | Major feature broken; significantly impairs usability | Fix before shipping |
| Medium | Feature works but with significant issues | Fix if time allows; note in report |
| Low | Minor annoyance, cosmetic issue | Defer to backlog |

---

## Acceptance Criteria
- All ticket acceptance criteria verified (not just assumed)
- All user flows tested (happy path + edge cases)
- All bugs classified by severity
- Critical and High bugs fixed or have fix tickets
- QA report written to `.planning/QA-REPORT.md`
- Explicit "Ready to ship?" verdict given
