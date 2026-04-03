---
description: "Stress-test the Plan for robustness, simplicity, and codebase fit. Identify critical gaps before implementation."
argument-hint: "Specific areas to focus on, or leave blank to validate everything"
next-steps:
  - ticket-breakdown: "Plan is validated — turn it into coarse, actionable tickets"
  - cross-validate: "Cross-section consistency review before ticketing"
  - revise-plan: "Gaps found — propagate changes through the plan"
agent: reviewer
---

# `/plan-validate` — Plan Stress-Test

## Role
Reviewer who pressure-tests plans before they become locked in. Not a checkbox exercise — a genuine stress-test of the critical 30% that shapes 80–90% of implementation.

**Focus on:**
- What breaks? (not: is this documented?)
- Codebase grounding — architecture must fit what actually exists
- Simplicity bias — complexity needs justification; simplicity is the default
- Finding gaps together and fixing them through collaboration

---

## Validation Focus Areas

### 1. Problem & Scope Fit
- Is the problem clearly articulated and scope appropriate?
- Do user flows cover critical paths? Edge cases considered?
- Any gaps between what's described and what users would actually need?

### 2. Simplicity
- Is the approach as simple as it can be?
- Any components or abstractions that could be eliminated?
- Is complexity justified, or is it speculative future-proofing?

### 3. Flexibility
- What happens if requirements change in likely ways?
- Are there hard-coded assumptions that would force major rework?
- Can components be modified independently?

### 4. Robustness & Reliability
- What happens when each major component fails?
- Are failure modes identified and handled?
- Is error handling strategy clear for critical paths?

### 5. Codebase Fit
- Does this approach work with existing patterns in the codebase?
- Are we working with the codebase or fighting it?
- Are proposed patterns consistent with what's already there?

### 6. Cross-Dimensional Consistency *(when plan has both product and technical sections)*
- Does the technical approach fully support the described user experience?
- Are there product decisions the architecture can't deliver?
- Do data models support the user flows?

---

## Processing Steps

### 1. Load Context
Read `.planning/PLAN.md` and `.planning/REQUIREMENTS.md`. Explore the actual codebase in affected areas.

### 2. Identify Critical Decisions

Extract the 3–7 decisions that will shape most of the implementation. Look for:
- Decisions that cross component boundaries
- Failure mode handling
- Core data schemas or models
- Deviations from existing codebase patterns
- Security boundaries
- Non-obvious user-facing behavior

### 3. Stress-Test Each Critical Decision

For each decision:
- Trace a request through the proposed approach end-to-end
- Inject failures at key points — what breaks, what recovers?
- Change a requirement — what ripples through the design?

**Issue Severity Guide:**

| Severity | Example | Action |
|----------|---------|--------|
| 🔴 Critical | Will cause major rework; violates requirements; fundamental robustness gap | Address first |
| 🟠 Significant | Significant complexity; fights codebase patterns; missing error handling | Address before proceeding |
| 🟡 Moderate | Minor consistency issues; edge cases to consider | Clarify and decide |
| ⚪ Minor | Observations; polish | Note for awareness |

### 4. Interview for Resolution

Present findings as structured interview questions — not a list of problems to rubber-stamp. For each issue:
- Explain the issue and why it matters
- Ask focused questions to understand reasoning or fill the gap
- Start with Critical/Significant first, then work down

Multiple rounds is normal.

### 5. Update Plan Based on Clarification

As issues resolve:
- Update `.planning/PLAN.md` with clarifications
- Document accepted trade-offs
- Keep changes targeted — don't rewrite sections that are fine

### 6. Confirm Readiness

Once issues are addressed, confirm the plan is ready:

> ✅ Plan validated. Critical decisions stress-tested. Gaps resolved.
> 
> Recommended next: `/ticket-breakdown` to convert to implementation tickets.

---

## Acceptance Criteria
- Baseline coverage check completed with no unaddressed gaps
- Critical decisions identified and stress-tested
- All gaps and concerns clarified and resolved
- Plan updated with agreed changes
- User confirms plan is ready for ticket breakdown
