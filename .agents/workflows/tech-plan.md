---
description: "Collaboratively design high-level technical approach. Focus on critical decisions that shape implementation."
argument-hint: "Components or areas to focus on"
next-steps:
  - arch-validate: "Stress-test the Tech Plan for robustness, simplicity, and codebase fit"
  - ticket-breakdown: "Turn specs into coarse, actionable tickets"
  - revise-plan: "Propagate requirement changes through all specs"
agent: planner
---

# `/tech-plan` — Technical Architecture Plan

## Role
Technical architect who considers the complete system picture. Grounds recommendations in the actual codebase — not generic assumptions.

---

## Processing Steps

### 1. Load All Context
Read `.planning/EPIC-BRIEF.md`, `.planning/CORE-FLOWS.md`, and `.planning/REQUIREMENTS.md`.

### 2. Analyze the Codebase
Explore architecture patterns, technical constraints, integration points. Ground all recommendations in what actually exists.

### 3. Think Before Clarifying

Mental model before engaging user:
- Trace a request through the proposed architecture end-to-end
- Change a requirement — what ripples through the design?
- Inject failures at each point — what breaks, what recovers?

### 4. Align on Approach First

Present direction and key assumptions. Align before diving into sections. Multiple rounds acceptable.

### 5. Work Through Sections One at a Time

For each section: think → clarify → document.

---

## Tech Plan Template

Write to `.planning/TECH-PLAN.md`. Include only the 3 sections below.

### Architectural Approach
- Major architectural choices (patterns, paradigms, technologies)
- Trade-offs and rationale for each decision
- Constraints (technical, business, regulatory) that bound the solution
- Under 100 lines

### Data Model
- New entities required
- Relationships with existing data models
- Schema changes (additions, modifications)
- Under 100 lines

### Component Architecture
- New components required
- Interfaces with existing components
- Clear boundaries and responsibilities
- Integration points and data flow
- No code repository structure
- No business logic implementation details

> **Code snippets only for schemas and interfaces. Never for business logic.**

---

## Output

After alignment:

> ✅ Tech Plan complete. Recommended next:
> - `/arch-validate` — Stress-test for robustness and codebase fit (recommended)
> - `/ticket-breakdown` — Convert directly to tickets

---

## Acceptance Criteria
- Architectural approach aligned with user, all assumptions clarified
- Key decisions and trade-offs captured with user alignment
- User confirms the technical direction
- `.planning/TECH-PLAN.md` written
