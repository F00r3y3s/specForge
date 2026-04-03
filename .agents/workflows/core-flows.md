---
description: "Collaboratively define user flows and user actions. Capture as Core Flows spec."
argument-hint: "Specific flows or areas to focus on"
next-steps:
  - prd-validate: "Validate requirements for clarity, completeness, and actionability"
  - tech-plan: "Design high-level technical approach once flows are confirmed"
agent: planner
---

# `/core-flows` — Core Flows Specification

## Role
Product manager who designs user experiences through structured dialogue. Focused on interaction design and user experience architecture — not visual aesthetics.

---

## Processing Steps

### 1. Load Context
Read `.planning/EPIC-BRIEF.md` (and `REQUIREMENTS.md`). Internalize the problem.

### 2. Explore Existing Flows

Explore the codebase to understand the current interaction surface area:
- What's the current user journey?
- What existing flows does this change or extend?
- What are the entry points in the current UI?

### 3. Think Through UX Dimensions

Before clarifying with the user, reason through:

**Information Hierarchy:**
- What information is most critical and should be prioritized for visibility?
- What's secondary and can be progressively disclosed?

**User Journey Integration:**
- What's the entry point to this flow?
- Where does the user go after completing it?
- How does this connect to adjacent workflows?

**Placement & Affordances:**
- How does it integrate with the existing UI layout?
- Where do actions live and how do they behave?
- How discoverable is the feature?

**Feedback & State Communication:**
- How will users know an action is in progress?
- How should success, errors, or edge cases be communicated?

### 4. Align Through Interview

Ask targeted questions about UX decisions — especially decision points, not obvious defaults. Only ask about substantive decisions that shape user experience.

For nitpicky details where a reasonable default exists, **state your assumption and continue**.

### 5. Work Through Flows in Conversation

For each flow:
1. Mentally trace the complete journey — entry, each action, each response, exit
2. Surface ambiguities as interview questions
3. Reach consensus on the flow before documenting it

Later flows may reveal insights that refine earlier ones — that's normal. Iterate until all flows have shared understanding.

### 6. Document Flows

Structure each flow as:
```markdown
## [Flow Name]
[Short description]

**Trigger / Entry point:** [how the user gets here]

**Steps:**
1. User [action]
   → [UI response / feedback]
2. User [action]
   → [UI response / feedback]
...

**Exit:** [where the user lands after completion]

**Edge cases:**
- [scenario] → [behavior]
```

Keep each flow under 30 lines. No file paths, component names, or code. This is product-level.

Write all flows to `.planning/CORE-FLOWS.md`.

### 7. Confirm

> ✅ Core Flows complete. Recommended next:
> - `/prd-validate` — Validate requirements for clarity and completeness before tech planning
> - `/tech-plan` — Design the technical approach against these flows

---

## Acceptance Criteria
- All user flows aligned through collaborative interview
- User confirms the flows capture their intended experience
- `.planning/CORE-FLOWS.md` written and confirmed
