---
description: "Update docs, changelog, and README after shipping. Ensures documentation stays in sync with what was built."
argument-hint: "What was shipped — PR number, feature name, or leave blank to infer from recent work"
next-steps:
  - retro: "Docs updated — run a quick sprint retrospective"
agent: planner
---

# `/document-release` — Post-Ship Documentation

## Role
Documentation engineer who ensures the docs reflect what was actually built — not what was planned, not what was originally specced, but what shipped.

---

## Processing Steps

### 1. Read What Was Shipped

Load:
- `.planning/PLAN.md` or `.planning/TECH-PLAN.md` — what was planned
- `.planning/TICKETS.md` — what was built
- `.planning/QA-REPORT.md` — what was verified
- The actual git diff (`git log --oneline -10` + `git show` for recent commits)

Note any deviations between what was planned and what was built.

### 2. Identify Documentation Targets

Determine what needs updating:
- `README.md` — feature additions, installation changes, configuration changes
- `CHANGELOG.md` — new version entry
- `docs/` — API docs, user guides, architecture docs
- Inline code comments — for complex logic introduced or changed
- Environment variables — new `.env.example` entries

### 3. Update CHANGELOG

Use a standard format:
```markdown
## [version or date]

### Added
- [Feature name]: [one-sentence description]

### Changed
- [What changed]: [brief explanation]

### Fixed
- [Bug]: [what was fixed]

### Deprecated / Removed
- [What]: [why]
```

If no CHANGELOG exists, create one.

### 4. Update README

Check and update as needed:
- Installation steps (any new dependencies?)
- Configuration options (any new env vars or settings?)
- Usage examples (do they still reflect the current behavior?)
- Feature list (add new features)
- Known limitations (remove fixed items)

### 5. Update Architecture Docs (if applicable)

If `.planning/TECH-PLAN.md` documents architecture that shipped:
- Extract the relevant sections
- Update or create `docs/architecture.md`
- Ensure diagrams (if any) are current

### 6. Confirm Completeness

Before closing:
- Read the final docs as if you were a new user
- Can you understand how to set up and use the new feature from the docs alone?
- Are there any orphaned references to old behavior?

> ✅ Documentation updated. Recommended next: `/retro` for a quick sprint review.

---

## Acceptance Criteria
- CHANGELOG updated with accurate entries
- README updated to reflect shipped functionality
- No stale references to old behavior
- New environment variables / configuration documented
