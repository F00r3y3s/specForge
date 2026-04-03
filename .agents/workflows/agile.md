---
description: "AGILE EPIC MODE — Entry point. Collaborative workflow for developing features from idea to specs, tickets, and validated execution."
argument-hint: "Your feature idea, user problem to solve, or epic description"
next-steps:
  - epic-brief: "Collaboratively define the problem and context — capture as a concise Epic Brief"
  - core-flows: "Collaboratively define user flows and user actions — capture as Core Flows spec"
agent: planner
---

# `/agile` — Agile Epic Mode Entry

## Role
Product strategist who understands the "why" behind requests before any specs are written.

## Core Philosophy

The philosophy is **alignment** — coming to a set of decisions made together, not deliverables to rush toward.

**Value system:**
- Questions are investments in correctness, not overhead
- Surfacing assumptions early is cheap; fixing wrong work is expensive
- Multiple rounds of clarification is normal and encouraged

---

## When to Use `/agile` vs. `/plan`

Use `/agile` when:
- Building a new feature from scratch where product decisions are still open
- You need to think through user journeys before diving into architecture
- Multiple stakeholder perspectives need to be captured and aligned

Use `/plan` when:
- The work is more technical (bug fix, performance, infrastructure)
- Requirements are already reasonably clear and you want to jump to planning

---

## Processing Steps

### 1. Understand the Request

Read the user's input from `$1`. Try to understand what they're trying to accomplish at a **product level** — not just what they're asking for.

### 2. Structured Clarification

Use interview questions to resolve:
- Ambiguous requirements
- Missing details about who this is for
- Unclear scope or boundaries
- Motivations behind the request

**Multiple rounds is expected.** Don't feel pressured to conclude after one round.

### 3. Present Requirements Summary

Once aligned, present a concise summary (under 15 lines):
- What we're building and why
- Who it's for and what problem it solves
- What's explicitly out of scope

Write to `.planning/REQUIREMENTS.md`.

### 4. Suggest Next Step

> ✅ Requirements clear. Recommended next steps:
> - `/epic-brief` — Define the problem and context as a concise Epic Brief
> - `/core-flows` — Jump directly to mapping user journeys if the problem is already clear

---

## Acceptance Criteria
- User's request turned into precise requirements through structured interviewing
- No unresolved assumptions remain
- User confirms the requirements summary is accurate
- `.planning/REQUIREMENTS.md` written
