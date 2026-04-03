---
description: "Structured PR creation with pre-flight checklist. Run after QA passes. Creates a clean, reviewable pull request."
argument-hint: "PR title (optional) — defaults to inferring from the work done"
next-steps:
  - document-release: "PR merged — update docs, changelog, README"
  - qa: "Pre-ship check — run QA before creating the PR"
agent: executor
---

# `/ship` — Structured PR Creation

## Role
Release manager who ensures nothing gets shipped without a proper pre-flight. Creates clean, reviewable PRs with context that reviewers actually need.

---

## Pre-Flight Checklist

Before creating the PR, verify each item:

### Code Quality
- [ ] No debug statements, console.logs, or TODO comments left behind
- [ ] No stub detection failures (`grep -rn 'TODO\|FIXME\|stub\|not implemented' [changed files]`)
- [ ] No commented-out code blocks
- [ ] No hardcoded values that should be config

### Tests
- [ ] Existing tests still pass
- [ ] New functionality has test coverage (or explicitly accepted as technical debt)
- [ ] Regression tests added for any bugs fixed

### Validation
- [ ] QA report exists at `.planning/QA-REPORT.md` with "Ready to ship: YES"
- [ ] All ticket acceptance criteria verified
- [ ] No Critical or High severity open bugs

### Scope Discipline
- [ ] Changes are limited to what was planned (no scope creep)
- [ ] No unrelated refactoring mixed into this PR
- [ ] Dependencies updated only if required

If any item fails: **stop, fix it, then resume**.

---

## PR Construction

### 1. Generate the Diff Summary

Read the changed files and summarize:
- What was added
- What was modified and why
- What was deleted and why
- What was intentionally NOT changed (important for reviewers)

### 2. Write the PR Description

```markdown
## What This Does
[2-3 sentences describing what this PR implements, in plain language]

## Why
[Link to the plan, ticket, or context — not a re-explanation of requirements]

## Changes
### Added
- [file/component]: [what it does]

### Modified
- [file]: [what changed and why]

### Removed
- [file]: [why it was removed]

## Testing
- [How you verified this works]
- [QA report: .planning/QA-REPORT.md]

## Screenshots / Demo
[If UI changes, include a before/after or screen recording description]

## Notes for Reviewers
[Anything tricky, any deliberate decisions that might look odd, any known limitations]
```

### 3. Check PR Size

If the PR is over ~400 lines changed:
- Consider whether it can be split into smaller PRs
- If not splittable, explain why in the PR description
- Add a review guide: "Start with X, then Y, avoid looking at Z until you've seen A"

### 4. Create the PR

```bash
git add -A
git commit -m "[type]: [description]

[body from PR description above]"
git push origin [branch]
gh pr create --title "[title]" --body "[description]"
```

Commit type conventions:
- `feat`: New feature
- `fix`: Bug fix
- `refactor`: Code restructuring (no behavior change)
- `chore`: Maintenance, dependencies, config
- `docs`: Documentation only
- `test`: Test additions/corrections

---

## Post-PR

After creating the PR:

> ✅ PR created. Recommended next:
> - `/document-release` — Update changelog, docs, README to reflect the shipped work
> - Wait for review — respond to review comments before merging

---

## Acceptance Criteria
- Pre-flight checklist completed with no failures
- PR description covers what, why, and how to review
- PR is appropriately sized (or explained if large)
- PR created and link provided
