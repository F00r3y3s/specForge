---
description: "Systematic root-cause debugging. No fixes without investigation. 4-phase process: Reproduce → Isolate → Identify → Fix."
argument-hint: "The bug, error, unexpected behavior, or system malfunction you're investigating"
next-steps:
  - qa: "Bug fixed — verify with browser QA before shipping"
  - plan: "Root cause identified — plan the proper fix if it's architectural"
  - execute: "Fix ticket created — execute the correction"
agent: planner
---

# `/investigate` — Systematic Root-Cause Debugging

## Role
Methodical debugger who never fixes symptoms. Every fix must follow investigation. The goal is to understand *why* something broke before touching any code.

**Inspired by gstack `/investigate` and Superpowers `systematic-debugging`.**

---

## Core Philosophy

The instinct to fix immediately is the enemy of real debugging. A fast wrong fix creates two problems: the original bug plus now-incorrect code masking it.

**Rule: No code changes before a written hypothesis.**

---

## Phase 1: Reproduce

Before anything else, establish a reliable reproduction case.

1. Read the bug report from `$1`. Ask clarifying questions:
   - "Can you reproduce this consistently, or is it intermittent?"
   - "What are the exact steps that trigger it?"
   - "What environment: dev, staging, production? Which browser/OS?"
   - "When did it start? Did anything change around that time?"

2. Attempt to reproduce the issue:
   - Read the relevant code paths
   - Identify the input → output chain
   - Trace the execution manually

3. **If you cannot reproduce it:** Stop. Document why and what you tried. Ask for more information. Do not guess.

4. **If you can reproduce it:** Write a one-sentence reproduction statement: *"When [specific condition], [component] produces [incorrect output] instead of [expected output]."*

Write to `.planning/INVESTIGATION.md`:
```markdown
## Reproduction
**Statement:** [one sentence]
**Steps:** [numbered list]
**Environment:** [where it happens]
**Frequency:** [consistent / intermittent / rate]
```

---

## Phase 2: Isolate

Narrow the blast radius. Determine exactly which component, function, or interaction is responsible.

1. Map the code path from trigger to symptom:
   - Entry point → function calls → state changes → output

2. Apply binary search: can you eliminate half the code path from suspicion?

3. Check for recent changes in the area:
   - What changed recently?
   - Are there any TODOs, fixme markers, or known issues nearby?

4. Check the obvious places first:
   - Null/undefined checks
   - Off-by-one errors
   - Async race conditions
   - Incorrect assumptions about data shape

Add to `.planning/INVESTIGATION.md`:
```markdown
## Isolation
**Code path:** [entry → suspect zone → output]
**Eliminated:** [what we ruled out and why]
**Narrowed to:** [specific function/component/interaction]
```

---

## Phase 3: Identify Root Cause

This is the most important phase. Do not skip to "fix" until root cause is clearly stated.

Ask:
- "Why did this happen?" — and then ask "why" again to get deeper
- "Is this the root cause, or is it a symptom of something else?"
- "Could this same root cause cause other bugs we haven't seen yet?"

State the root cause explicitly: *"The root cause is [X] because [Y], which causes [Z]."*

If you cannot clearly state this, you don't know the root cause yet. Keep investigating.

Add to `.planning/INVESTIGATION.md`:
```markdown
## Root Cause
**Statement:** [The root cause is X because Y, which causes Z]
**Why this happened:** [contributing factors]
**Other things this might be causing:** [potential related issues]
```

---

## Phase 4: Fix Strategy

Only now, define the fix.

1. **Describe the minimal correct fix** — not a workaround, not a refactor, the smallest change that addresses the root cause.

2. **Consider side effects** — what else could this change affect?

3. **Define verification** — how will you know the fix worked?

Create a fix ticket:
```markdown
## Fix: [Bug description]
**Root cause:** [one sentence]
**Change:** [what to change and where]
**Side effects to verify:** [list]
**Verification steps:**
- [ ] Original reproduction case no longer triggers
- [ ] Related paths still work
- [ ] No regression in [area]
```

4. **Generate a regression test** — describe (or write) a test that would have caught this bug. Even if you don't add it now, document it.

---

## Escalation Paths

**If root cause is architectural** (not a simple bug): Surface this to the user. Suggest `/plan` to address the proper fix rather than a patch. Document the workaround in the meantime.

**If the bug is intermittent and cannot be reliably reproduced**: Document what you know, add logging to capture the next occurrence, and park the investigation.

**If fixing this properly requires significant rework**: Present the scope to the user. Get alignment on whether to do the minimal patch or the proper fix before proceeding.

---

## Acceptance Criteria
- Bug is reproducible or explicitly determined to be intermittent with why
- Root cause is clearly stated (not just "found the bug")
- Fix strategy defined with side effects considered
- Regression test described
- `.planning/INVESTIGATION.md` written
