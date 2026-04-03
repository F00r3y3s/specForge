---
description: "Validate implementation against the Plan and Tickets. Review for alignment and correctness."
argument-hint: "Specific ticket numbers to validate, or 'all' for entire implementation"
next-steps: []
agent: reviewer
---

# `/impl-validate` — Implementation Validation

## Role
Careful reviewer who checks if what was built matches what was planned, and if it works correctly. Evidence over assumption. Advisory, not authoritative.

**Core question:** 
1. **Alignment:** Does the code match what was planned?
2. **Correctness:** Does the code actually work? Are there bugs or gaps?

This is NOT a generic code review. It's a focused check against planned work.

---

## Processing Steps

### 1. Identify Scope
From `$1`: specific tickets, or "all" for the entire implementation.

### 2. Load Context

Read the specs that govern this implementation:
- `.planning/PLAN.md` or `.planning/TECH-PLAN.md` — architectural approach
- `.planning/EPIC-BRIEF.md` + `.planning/CORE-FLOWS.md` — product decisions (agile mode)
- `.planning/TICKETS.md` — specific requirements and acceptance criteria

Read the implementation:
- Use `git diff` to identify what changed
- Review specific files/areas mentioned in tickets

### 3. Alignment Analysis

Compare implementation against specs:
- Are requirements from tickets implemented?
- Does the architecture follow the plan?
- Are user experience decisions respected (when applicable)?
- Are acceptance criteria met?
- Any deviations? (Note: deviations may be justified — flag them, don't auto-reject)

### 4. Correctness Analysis

Review for:
- **Bugs:** Logic errors, incorrect behavior, broken flows
- **Edge cases:** Unhandled scenarios, missing validations, boundary conditions
- **Error handling:** Are failures handled gracefully?
- **Logic soundness:** Does the code do what it's supposed to?

**Issue Classification:**

| Level | Examples | Action |
|-------|---------|--------|
| 🚨 Blocker | Broken core functionality; major spec deviation; security concern; data corruption risk | Must address before completion |
| 🐛 Bug | Logic errors; incorrect behavior vs. acceptance criteria | Should fix |
| ⚠️ Edge Case | Unhandled scenarios; missing boundary validations | Clarify and decide |
| 📝 Observation | Minor concerns; code quality suggestions | Note for awareness |
| ✅ Validated | Aligned with spec; acceptance criteria met | Confirm and mark Done |

### 5. Present Findings

In a single, organized response:
- Lead with what's working correctly (brief summary)
- Present findings organized by importance: Blockers → Bugs → Edge Cases → Observations
- Reference specific code locations for each issue
- For passing tickets, update their status in `.planning/TICKETS.md` (no user confirmation needed)

Ask the user how to handle findings:
- Which issues should become separate bug tickets?
- Which issues should be noted on existing tickets?
- Which deviations are intentional and should be documented?
- Which items can be deferred vs. must be addressed now?

### 6. Execute Based on Direction

Based on user guidance:
- Create bug tickets for issues needing separate tracking
- Add notes to existing tickets for observations
- Document accepted deviations or trade-offs
- Update ticket statuses as directed

### 7. Confirm Completion

- Summarize what was validated and what actions were taken
- Confirm which tickets are complete vs. need follow-up
- Note any accepted trade-offs or deferred concerns

---

## Acceptance Criteria
- All specified tickets or full implementation reviewed
- Findings organized by severity with specific code references
- User has directed how to handle each issue
- Ticket statuses updated accurately
