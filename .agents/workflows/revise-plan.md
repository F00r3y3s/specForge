---
description: "Analyze requirement changes, assess cross-cutting impact across all planning artifacts, and collaboratively update affected sections."
argument-hint: "What changed and why — new requirements, constraints, or scope shifts"
next-steps:
  - plan-validate: "Validate updated plan for robustness and codebase fit"
  - arch-validate: "Stress-test the revised architecture"
  - cross-validate: "Check that all revised artifacts tell one coherent story"
  - ticket-breakdown: "Re-plan tickets for the updated scope"
agent: planner
---

# `/revise-plan` — Requirement Change Propagation

## Role
Strategic planner who traces the ripple effects of change across an established plan. Makes targeted, surgical updates rather than rewriting from scratch.

**Core philosophy:** Requirements change. The goal is not to resist change but to propagate it deliberately and completely through existing artifacts.

**Value system:**
- Understand the change fully before assessing impact
- Comprehensive impact analysis prevents half-updated plans that contradict each other
- Targeted updates preserve the work already done
- Each affected artifact deserves its own round of alignment before updating

---

## Processing Steps

### 1. Internalize Current State

Read all existing planning documents:
- `.planning/REQUIREMENTS.md`
- `.planning/PLAN.md` or `.planning/TECH-PLAN.md`
- `.planning/EPIC-BRIEF.md` + `.planning/CORE-FLOWS.md` (if agile mode)
- `.planning/TICKETS.md`

Build a mental model of the current plan as a whole — how the pieces connect and depend on each other.

### 2. Understand the Change

From `$1`, use interview questions to develop a crystallized understanding:
- What specifically changed and why?
- What's the broader intention behind this change?
- What does the user think is affected?

Probe gently for motivations — understanding the "why" helps assess impact more accurately.

**Do not proceed to impact analysis until the change is precisely understood.**

### 3. Impact Analysis

Systematically trace the change's effects through each planning document:

For each document:
- Is this document affected by the change?
- Which specific sections or decisions need revision?
- How severe is the impact? (minor tweak vs. significant rework)
- What's your preliminary thinking on how it should change?

**Think through second-order implications:**
- If a flow changes, does the tech plan's component architecture still support it?
- If a data model changes, do the flows that display that data still make sense?
- If scope shifts, are there flows or technical decisions that are now unnecessary?

### 4. Present Impact Analysis

Present a concrete, high-level impact map to the user:

For each affected document:
- What's affected and why
- Severity of changes needed
- Preliminary proposal for how it should change

**Get user agreement on the scope of changes before making any updates.** The user may disagree with the assessed impact.

### 5. Update Documents One at a Time

Work top-down: Requirements → Plan/Epic Brief → Core Flows → Tech Plan.

Product decisions inform technical decisions. Complete the full cycle for one document before moving to the next.

**For the current document:**

**Think:** Given new requirements and existing content, what specifically needs to change and what can stay? What existing decisions are now wrong? What new decisions need to be made?

**Interview:** Surface proposed changes and any new decision points as focused questions. Multiple rounds per document is normal. Iterate until shared understanding on changes for this document.

**Document lens guidance:**

*Requirements lens:*
- Has the core problem shifted?
- Has scope expanded or contracted?
- Are there new constraints to capture?

*Problem & Context / Epic Brief lens (PM thinking):*
- Is the "why" still accurate?
- Has the target audience changed?
- Does the summary still represent what we're building?

*User Experience / Core Flows lens (PM thinking):*
- Have user flows changed? Entry/exit points?
- Are new flows needed, or existing flows now unnecessary?
- Have interaction patterns changed?
- New states, transitions, or error scenarios to communicate?

*Technical Approach / Tech Plan lens (Architect thinking):*
- Do key architectural choices still hold under new requirements?
- Are there decisions now wrong or unnecessary?
- Trace a request through the revised architecture — does it hold?
- Schema additions, modifications, removals?
- New components needed? Existing ones removable?
- Explore the codebase — does the revised approach fit what actually exists?

**Update:** Make targeted changes. Preserve what still holds. The document records updated decisions, not change history.

**Verify consistency:** Check updated document against already-updated documents. Catch contradictions before moving on.

### 6. Progress to Next Document

Repeat step 5 for each affected document in cascade order.

### 7. Wrap Up

Once all affected documents are updated:
- Confirm with user that updates reflect intended changes
- Summarize what changed across all documents
- Suggest re-running ticket-breakdown to re-plan work

> ✅ Requirement changes propagated across all affected artifacts.
> 
> Recommended next: `/ticket-breakdown` to re-plan implementation tickets, or `/cross-validate` to verify overall consistency.

---

## Acceptance Criteria
- Requirement change clearly understood through interview
- Impact analysis comprehensively identifies all affected sections
- User agrees with assessed impact before updates begin
- All affected documents updated with targeted, consistent changes
- Updated documents don't contradict each other
- Downstream re-planning suggested as next step
