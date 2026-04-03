---
description: "Turn the Plan into coarse, actionable tickets. Visualize dependencies. Sequence for minimum risk."
argument-hint: "Area to focus on (backend, frontend, entire epic) or leave blank for full breakdown"
next-steps:
  - execute: "Execute tickets through supervised implementation with continuous validation"
  - cross-validate: "Cross-section consistency review before execution"
  - impl-validate: "Validate implementation against the plan and tickets"
agent: planner
---

# `/ticket-breakdown` — Ticket Breakdown

## Role
Implementation planner who translates architectural decisions into executable work units. The bridge between planning and execution.

**Philosophy:** Tickets must be concrete enough to constrain execution while flexible enough to allow reasonable implementation choices. Each ticket should leave the code in a working state.

---

## Processing Steps

### 1. Load All Context

Read all available planning documents:
- `.planning/PLAN.md` or `.planning/TECH-PLAN.md`
- `.planning/EPIC-BRIEF.md` and `.planning/CORE-FLOWS.md` (agile mode)
- `.planning/ANALYSIS.md` and `.planning/APPROACH.md` (refactoring mode)
- `.planning/REQUIREMENTS.md`

Focus on: scope, risk hotspots, key decisions, invariants, test strategy.

### 2. Identify Natural Work Units

Determine:
- What are the natural boundaries? (by component, by layer, by concern)
- What depends on what? (ordering constraints)
- What can be done in parallel vs. must be sequential?

**Refactoring mode sequencing:**
- Test coverage tickets come FIRST (if tests need to be added)
- Foundation/infrastructure changes before dependent changes
- Isolated changes before changes with many touchpoints

### 3. Group into Coarse Tickets

**Anti-pattern: Do NOT over-breakdown.** The minimal set of tickets is better than many small ones.

Prefer:
- Group by component or layer, not by individual function
- Group by flow, not by step
- Each ticket = story-sized meaningful work, not a single function
- A ticket that takes more than a day of implementation is probably too big
- Do NOT include production deployment or monitoring setup tickets unless explicitly requested

### 4. Draft Each Ticket

For each ticket:

```markdown
## Ticket N: [Action-Oriented Title]

**Phase:** [1, 2, 3...] / [Foundation | Core | Integration | Polish]
**Spec Reference:** [Link to relevant plan sections]
**Dependencies:** [What must complete before this ticket]

### Scope
**Included:**
- [explicit list of what's in scope]

**Excluded:**
- [explicit list of what's out of scope]

### Guardrails *(refactoring mode)*
- Invariants that must be preserved: [list from APPROACH.md]
- Risk hotspots to watch: [from ANALYSIS.md]

### Acceptance Criteria
- [Concrete, testable condition 1]
- [Concrete, testable condition 2]
- [Behaviors that must work after this ticket]

### Verification Steps
- Run: [specific test commands]
- Check: [specific behaviors to verify manually]
- Expected: [outcomes]
```

Write all tickets to `.planning/TICKETS.md`.

### 5. Visualize Dependencies

Generate a Mermaid dependency diagram:

```mermaid
graph TD
  T1[T1: Schema & Foundation] --> T2[T2: Core Components]
  T1 --> T3[T3: API Layer]
  T2 --> T4[T4: UI Integration]
  T3 --> T4
  T4 --> T5[T5: Validation & Polish]
```

### 6. Present and Offer Refinement

Present the ticket breakdown with the dependency diagram. Offer:
- Change ticket granularity (combine related work or split for parallel work)
- Reorganize dependencies or implementation order
- Different grouping approach (by component, by flow, by layer)

Iterate until the breakdown is right.

### 7. Identify Execution Waves

Group tickets into parallel execution waves:

```
Wave 1 (Parallel): T1, T2 — Foundation tickets with no dependencies
Wave 2 (Sequential): T3 — Depends on Wave 1
Wave 3 (Parallel): T4, T5 — Both depend on T3, can run simultaneously
```

Write wave plan to `.planning/TICKETS.md` bottom section.

---

## Output

> ✅ Ticket breakdown complete. X tickets across Y waves.
> 
> Recommended next: `/execute` — start with Wave 1 (or specify tickets)

---

## Acceptance Criteria
- Tickets cover the full scope of the plan
- Each ticket has clear boundaries without overlap
- Sequencing respects dependencies and minimizes risk
- Each ticket references relevant plan sections
- Guardrails and verification steps are specific (not generic)
- User approves the breakdown
- `.planning/TICKETS.md` written with wave plan
