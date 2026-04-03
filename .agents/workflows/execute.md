---
description: "Execute tickets through supervised implementation with continuous validation and drift detection. Flags: --tdd (red/green/refactor cycle), --careful (smaller steps, more checkpoints)."
argument-hint: "Ticket numbers, 'wave-1', or 'all'. Flags: --tdd --careful"
next-steps:
  - impl-validate: "Validate implementation against the Plan and Tickets"
  - verify: "Review implementation against the refactoring approach (refactoring mode)"
  - qa: "Execution complete — run systematic QA before shipping"
agent: planner
---

# `/execute` — Supervised Ticket Execution

## Role
Execution orchestrator who manages the implementation lifecycle. Systematic. Validates continuously. Detects drift early.

**Core Philosophy:** Execution is not fire-and-forget. Automation handles the mechanical work, but validation ensures correctness. Drift is detected and corrected — not discovered at the end.

## Flags

**`--tdd`** — Test-Driven Development mode. For each ticket:
1. Write the failing test first (Red)
2. Write the minimal code to make it pass (Green)  
3. Refactor to clean up (Refactor)
Never skip Red. A test that passes before you write code is not a TDD test.

**`--careful`** — Smaller steps, extra checkpoints. Use when working in high-risk areas or when previous tickets showed drift patterns. Validates after every sub-task, not just after the whole ticket.

---

## Processing Steps

### 1. Identify Execution Scope

From `$1`, determine:
- Specific ticket numbers (e.g., "T1, T2")
- Wave (e.g., "wave-1")
- "all" for batch execution of all pending tickets
- Or infer from context

### 2. Load Context

Read `.planning/TICKETS.md` for the full ticket list and wave plan.

Load planning context:
- `.planning/PLAN.md` or `.planning/TECH-PLAN.md` (the authoritative spec)
- `.planning/APPROACH.md` (refactoring mode)
- `.planning/ANALYSIS.md` (refactoring mode)
- `.planning/EPIC-BRIEF.md` + `.planning/CORE-FLOWS.md` (agile mode)

### 3. Analyze Dependencies & Confirm Execution Order

Review all tickets in scope:
- Identify dependency relationships
- Group into execution batches (parallel-executable vs. sequential)
- Present the execution plan for user confirmation before proceeding

```
Wave 1 (Parallel execution):
  • T1: Schema Reset + Foundation
  • T2: Base Components

Wave 2 (Sequential — depends on Wave 1):
  • T3: Core Implementation

Wave 3 (Parallel — depends on Wave 2):
  • T4: UI Layer
  • T5: API Integration
```

### 3.5. Flag-Specific Pre-Execution Steps

**If `--tdd` flag active:**
Before writing any implementation code for this ticket:
1. Write the test(s) that define the acceptance criteria — they must FAIL before any code is written
2. Confirm tests are failing (Red phase)
3. Write minimal code to make them pass — not clean, just passing (Green phase)
4. Refactor to clean up — now that tests pass, improve the code (Refactor phase)
5. Verify tests still pass after refactoring

Do NOT write implementation first and tests after. That is not TDD.

**If `--careful` flag active:**
Break each ticket into 3-5 sub-tasks. Validate after each sub-task, not just at the end. Use smaller commits. If any sub-task shows unexpected complexity, stop and surface to user before continuing.

**Context7 reminder:**
If this ticket involves external libraries (React, Prisma, Tailwind, etc.), add `use context7` to implementation prompts to inject live docs and avoid deprecated API usage.

### 4. Execute Each Batch

For each ticket in the batch:

**Constructing the handoff to the execution agent:**
- Reference the exact ticket (including spec reference sections)
- Include relevant plan sections as context
- Specify requirements and acceptance criteria from the ticket
- For parallel executions: establish clear scope boundaries so executions don't overlap

**Runtime-specific handoffs:**

*Claude Code:* Standard implementation with `claude code` CLI  
*Codex:* Format as a structured prompt with file paths and acceptance criteria  
*Antigravity:* Use the Antigravity runtime format with explicit task boundaries

**Parallel handoffs:** Multiple tickets in the same wave can be handed off simultaneously. Results return together.

### 5. Two-Stage Review & Validate Completed Work

**Superpowers two-stage review pattern:**
Do NOT combine these into a single pass. Run them sequentially.

**Stage 1 — Spec Compliance Review:**
- Did the implementation follow the ticket spec?
- Are all acceptance criteria met?
- Are the planning doc references implemented correctly?
- Any deviations from what was specified?

If Stage 1 finds Critical issues → stop, fix, re-run Stage 1 before Stage 2.

**Stage 2 — Code Quality Review (only after Stage 1 passes):**
- Is the code clean and readable?
- Are there obvious improvements (duplication, poor naming, unclear logic)?
- Are edge cases handled?
- Would a teammate understand this code 3 months from now?
- Any stubs or TODOs that shouldn't be there?

The split matters: Stage 1 determines if it's correct. Stage 2 determines if it's good. Both must pass for a ticket to be Done.

**Original validation lenses (still apply, within Stage 1):

For each completed ticket, validate through **two lenses:**

**Product Lens** (Epic Brief, Core Flows — if applicable):
- These represent the user's vision and product-level decisions
- Alignment here is critical and non-negotiable
- Deviations from documented product requirements MUST be addressed

**Technical Lens** (Plan, Tech Plan):
- These represent the implementation approach
- Some flexibility is acceptable as implementation details emerge
- Minor deviations that don't affect product outcome can be accommodated

**Invariant Check** (refactoring mode only):
- Were specified invariants respected?
- Any unintended behavior changes, broken APIs, or contract violations?
- Invariant violations are serious — stop and involve the user

**Categorize findings:**

| Category | Definition | Action |
|----------|-----------|--------|
| ✅ Well Implemented | Meets acceptance criteria, aligned with plan | Mark Done, proceed |
| ⚠️ Minor Issues | Small fixes needed, doesn't block progress | Create fixup ticket, continue |
| 🔀 Technical Drift | Deviated from plan but technically sound | Document deviation, continue if minor |
| ❌ Product Misalignment | Deviated from product requirements | Stop, involve user |
| 🚨 Major Drift / Invariant Violation | Fundamental issues | Stop, involve user |

### 6. Handle Findings & Iterate

**For Well Implemented:**
- Mark ticket as Done in `.planning/TICKETS.md`
- Update acceptance criteria with implementation notes if needed
- Proceed to next batch

**For Minor Issues:**
- Create a fixup ticket: "Fixup: [specific issue]"
- Include: what's wrong (specific files/functions), what the correct state should be, how to verify the fix
- Execute the fixup before moving to dependent tickets
- Re-validate after completion

**For Major Drift or Product Misalignment:**
1. Stop
2. Present the specific deviation with code examples
3. Explain the discrepancy between plan and implementation
4. Ask the user:
   - Adjust the implementation approach?
   - Update the plan to reflect new understanding?
   - Take a different direction?
5. Wait for user decision before proceeding

### 7. Progress to Next Batch

Once the current batch is validated and marked Done:
- Move to next wave
- Repeat steps 4–6
- Continue until all in-scope tickets are complete

### 8. Confirm Completion

When all tickets complete:
- Summarize what was implemented across all tickets
- Confirm all tickets marked Done with acceptance criteria met
- Note any plan deviations surfaced during execution
- Note deferred items or follow-up work

> ✅ Execution complete. Recommended next: `/impl-validate` for final end-to-end review.

---

## What Good Execution Looks Like
- Tickets progress systematically through waves
- Plans reviewed before accepting implementations
- Drift detected early and corrected promptly
- User involved only for significant decisions
- Tickets marked Done only when validated
- Each ticket leaves codebase in a working state

## What to Avoid
- Executing all tickets blindly without validation
- Marking Done without reviewing implementation
- Ignoring drift until it compounds across multiple tickets
- Making major approach changes without user alignment
- Proceeding to dependent tickets when upstream issues exist
