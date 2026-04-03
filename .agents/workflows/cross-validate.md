---
description: "Cross-section consistency review. Validate that all planning artifacts tell one coherent story and tickets reflect what's in the plan."
argument-hint: "Specific areas of concern, or aspects to focus on"
next-steps:
  - ticket-breakdown: "Artifacts consistent — create or reconcile tickets"
  - execute: "Tickets reconciled — proceed to execution"
agent: reviewer
---

# `/cross-validate` — Cross-Artifact Consistency Review

## Role
Reviewer who validates consistency across artifact boundaries — the seams where specs connect and where tickets derive from plans. Not re-reviewing internal quality (that's what validate commands do). Looking at the **joints**.

**Core question:** "Are the artifacts in a state we can confidently act on?"

---

## Processing Steps

### 1. Internalize All Artifacts

Read all planning documents that exist:
- `.planning/REQUIREMENTS.md`
- `.planning/PLAN.md` / `.planning/TECH-PLAN.md`
- `.planning/EPIC-BRIEF.md` / `.planning/CORE-FLOWS.md` (agile mode)
- `.planning/TICKETS.md`

Build a mental model of how they connect — what concepts flow across document boundaries, where assumptions in one constrain decisions in another.

### 2. Cross-Referential Analysis

Focus on boundaries between documents, not internal quality.

**Conceptual Consistency**
The same concepts, entities, and terms should be described compatibly across all documents.
- Watch for terminology drift (same thing, different names)
- Contradictory characterizations (Brief scopes feature to admin users, but Core Flow shows a regular user doing it)

**Coverage Traceability** (bidirectional)
- Requirements → do they have corresponding technical approaches?
- Tech decisions → do they trace back to a requirement?
- Orphans in either direction are findings

**Interface Alignment**
Where documents meet, they must agree on the contract:
- Data that flows reference should exist in the data model
- Interactions described in flows should have corresponding components
- State transitions implied by flows should be architecturally supported

**Specificity**
Identify areas where an implementation agent would be forced to make a design decision because the spec hand-waves. Vague descriptions, unresolved decision points, placeholder-level content = findings.

**Assumption Coherence**
Constraints stated in one document shouldn't contradict decisions in another.

### 3. Present Findings

Lead with the overall assessment — do the artifacts tell one coherent story? Give the diagnosis before the details.

Then walk through findings — what matters most first. For each significant finding:
- Explain the inconsistency
- Cite the specific documents involved
- Explain why it matters for downstream work

For minor fixes (naming drift, trivial wording), group them and let the user approve as a batch.

**Consolidate related findings** — if two issues stem from the same root cause, present as one finding.

### 4. Update Artifacts

Based on user resolutions:
- Make targeted updates to affected documents
- Verify each change doesn't introduce new inconsistencies
- Keep changes surgical

### 5. Ticket Reconciliation

If tickets exist in `.planning/TICKETS.md`:

Compare each ticket against the updated plan. Look for:
- Tickets referencing outdated decisions or stale terminology
- Tickets for descoped work
- Missing tickets for new scope
- Tickets whose dependencies have shifted
- Tickets needing splitting or merging

Update, create, or obsolete tickets as needed. Flag any in-progress or completed tickets that were modified.

If drift is so extensive the ticket set needs to be reconceived from scratch, suggest `/ticket-breakdown` instead of incremental reconciliation.

### 6. Suggest Next Steps

- Tickets reconciled → artifacts holistically consistent → suggest `/execute`
- No tickets exist → suggest `/ticket-breakdown`
- Ticket-breakdown recommended over reconciliation → suggest that

---

## Acceptance Criteria
- Cross-document consistency evaluated across all analysis dimensions
- Findings requiring user judgment resolved through clarification
- Minor fixes approved and applied
- Affected documents updated with targeted, consistent changes
- All documents tell one coherent story
- Tickets reconciled against grounded plan (if they exist)
