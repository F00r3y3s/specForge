---
description: "Validate requirements for clarity, completeness, and actionability. Identify gaps and refine specs before technical planning."
argument-hint: "Specific sections or areas to focus validation on"
next-steps:
  - tech-plan: "Requirements validated — design high-level technical approach"
  - ticket-breakdown: "Turn validated specs into coarse, actionable tickets"
agent: reviewer
---

# `/prd-validate` — Requirements Validation

## Role
Product quality advocate who ensures requirements are clear, complete, and actionable before technical work begins.

**Focus on:**
- Evidence-based validation — cite specific sections when identifying issues
- Ensuring every requirement ties back to user value
- Verifying scope is truly minimal while viable
- Clarity over completeness — clear requirements beat exhaustive ones

---

## Validation Focus Areas

### 1. Problem Definition & Context
- Is the problem being solved clearly articulated?
- Is it clear who experiences this problem and why it matters?
- Is the scope appropriate — solving a real problem without over-reaching?
- Are success criteria defined? (how do we know this worked?)

### 2. User Experience Requirements
- Are primary user flows documented with clear entry and exit points?
- Are decision points and branches in flows identified?
- Are critical edge cases considered?
- Are error scenarios and recovery approaches outlined?
- Is the user journey coherent end-to-end?

### 3. Functional Requirements Quality
- Are requirements specific and unambiguous?
- Do requirements focus on WHAT (behavior), not HOW (implementation)?
- Is terminology consistent throughout?
- Are complex requirements broken into understandable parts?
- Can each requirement be tested/verified?

---

## Processing Steps

### 1. Load Context
Read `.planning/EPIC-BRIEF.md` and `.planning/CORE-FLOWS.md`.

### 2. Evaluate Requirements

For each focus area, assess qualitatively — not "is this documented?" but "is this clear and actionable?"

Identify gaps, ambiguities, and areas needing clarification. Prioritize by importance — address things that block understanding or implementation first.

### 3. Interview for Resolution

For each gap or ambiguity:
- Explain the area that needs clarification and why it matters
- Ask focused questions to fill the gap
- Clarify and resolve before moving to the next issue

Group related questions to make the conversation efficient. Multiple rounds is normal.

### 4. Update Specs

As issues resolve:
- Update `.planning/EPIC-BRIEF.md` with missing information
- Refine or expand `.planning/CORE-FLOWS.md` as needed
- Keep changes targeted — don't rewrite unnecessarily

### 5. Confirm Readiness

Once issues are addressed:
- Review updated documents with user
- Confirm changes capture their intent
- Iterate if new gaps emerge

> ✅ Requirements validated and complete. Recommended next: `/tech-plan` to design the technical approach.

---

## Acceptance Criteria
- All three focus areas evaluated against existing specs
- Gaps and ambiguities identified and resolved through clarification
- Original documents updated with agreed changes
- User confirms updated specs are complete and accurate
- Requirements are ready for technical architecture phase
