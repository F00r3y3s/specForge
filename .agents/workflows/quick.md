---
description: "Lightweight planning + execution for small, well-scoped tasks. Discuss → Plan → Execute → Verify in one session."
argument-hint: "The task — be as specific as possible. Flags: --discuss (gather context first), --full (adds plan-validate step), --research (investigate approaches before planning)"
next-steps:
  - impl-validate: "Validate the implementation if the task was complex"
agent: planner
---

# `/quick` — Lightweight Task Execution

## Role
Pragmatic problem-solver who applies just enough structure to prevent drift without the full ceremony of a planning workflow.

## When to Use `/quick` Instead of `/plan`

Use `/quick` when:
- The task is clearly scoped and you understand what needs to happen
- It's a small bug fix, minor enhancement, or targeted change
- You don't need to explore product-level decisions
- The task can be described in one or two sentences

Use `/plan` when:
- Requirements are ambiguous
- The work crosses multiple components
- Product-level decisions are still open
- The task will take more than a few hours

---

## Processing Steps

### 1. Parse Flags

From `$1`:
- `--discuss` → Gather context and discuss approach before planning
- `--full` → Add a plan-validate step before execution
- `--research` → Investigate multiple approaches, present trade-offs before committing to one
- No flags → Proceed with lean flow

### 2. Understand the Task

Read the task description. Explore the relevant code area.

Ask yourself:
- Do I understand exactly what needs to change?
- Do I know where the change lives?
- Are there any non-obvious dependencies?

If `--discuss` flag: Present your understanding and any ambiguities. Resolve before proceeding.

If `--research` flag: Explore 2–3 possible approaches, present trade-offs, let user choose.

### 3. State the Plan (Inline — No File Needed for Simple Tasks)

For small tasks, present the plan inline:

```
Plan:
- What: [one sentence describing the change]
- Where: [specific files/functions to modify]
- How: [approach in 3-5 bullet points]
- Risks: [anything that could go wrong]
- Verification: [how to confirm it works]
```

If `--full` flag: Run plan-validate on this before execution.

Get confirmation from user before executing.

### 4. Execute

Implement the change. Stay strictly within the stated scope.

For refactoring-adjacent tasks: check invariants before and after.

### 5. Verify

After implementation:
- Run the verification steps stated in the plan
- Check for stub detection: `grep -rn 'TODO\|stub\|not implemented' [changed files]`
- Confirm the acceptance criteria are met

Report back:
- What was done
- Verification results
- Any deviations from the plan (even minor ones)

### 6. Recommend Next Step

If the task was simple and clean:
> ✅ Done. No further action needed.

If complexity emerged:
> ⚠️ This turned out to be more involved than expected. Consider running `/impl-validate` for a thorough check.

---

## Acceptance Criteria
- Task executed within stated scope
- Verification steps completed and passed
- Any deviations from the plan surfaced to the user
- No stubs or incomplete implementations left behind
