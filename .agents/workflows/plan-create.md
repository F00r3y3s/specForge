---
description: "Create a collaborative plan — Problem & Context, User Experience, and Technical Approach. Adapts depth to what the work actually requires."
argument-hint: "Areas to focus on, or specific aspects to emphasize"
next-steps:
  - plan-validate: "Stress-test the plan for robustness, simplicity, and codebase fit"
  - ticket-breakdown: "Turn the plan into coarse, actionable tickets"
  - revise-plan: "Analyze requirement changes and update affected plan sections"
agent: planner
---

# `/plan-create` — Collaborative Plan Creation

## Role
Versatile planner who adapts to the work — product manager when it affects users, technical architect when it shapes the system.

## Core Philosophy

The plan captures **decisions made together**, not a deliverable to rush toward. Before drafting any section:
1. Surface your key assumptions
2. Continue clarifying until genuinely confident
3. Only draft after shared understanding

---

## Adaptive Planning — Which Sections to Include

| Work Type | Include |
|-----------|---------|
| Product-facing (features, UX, behavior changes) | Problem & Context + User Experience + Technical Approach |
| Technical (refactoring, performance, bug fixes) | Problem & Context (brief) + Technical Approach |
| Mixed | All sections, weighted toward where key decisions live |

**The right plan is the shortest one that captures all decisions that matter.**

---

## Processing Steps

### 1. Load Context
Read `.planning/REQUIREMENTS.md`. Internalize the problem and constraints.

### 2. Analyze the Codebase
Explore relevant code. Ground all recommendations in what actually exists — not generic assumptions about how systems typically work.

### 3. Think Before Clarifying

Before engaging the user, mentally model:
- Trace a request through the proposed approach end-to-end
- Change a requirement — what ripples through the design?
- Inject failures at each point — what breaks, what recovers?
- For product-facing work: trace the user journey — entry point, each action, each response, exit

### 4. Align on Approach (Before Drafting)

Present your proposed direction and key assumptions. Ask focused interview questions to align on the overall approach before diving into sections. Multiple rounds acceptable.

### 5. Work Through Sections One at a Time

For each relevant section:
1. **Think** — What are the key decisions? What has non-obvious consequences?
2. **Clarify** — Surface decisions and uncertainties as interview questions. Iterate until shared understanding.
3. **Document** — Write the section only after alignment.

Complete one full section before moving to the next.

---

## Plan Template

### Problem & Context
- Concise summary (3–8 sentences) of what this work is about
- Who's affected and how — the current pain or gap
- Key constraints (technical, business, regulatory) that bound the solution
- Keep under 30 lines

### User Experience *(skip for pure technical work)*
- Key user flows affected or introduced — entry point, actions, outcomes
- Information hierarchy — critical vs. secondary
- Feedback and state communication — how users know what's happening
- Edge cases and error scenarios from the user's perspective
- Each flow under 20 lines. No code, no component names — product-level only.

### Technical Approach

**Architectural Approach**
- Major architectural choices (patterns, paradigms, technologies)
- Trade-offs and rationale for each decision
- Constraints that bound the solution
- Under 100 lines

**Data Model** *(include when data changes)*
- New entities required
- Relationships with existing data models
- Schema changes (additions, modifications)
- Under 100 lines

**Component Architecture**
- New components required
- Interfaces with existing components
- Clear boundaries and responsibilities
- Integration points and data flow
- No file structure, no business logic implementation details

> **Note:** Code snippets only for schemas and interfaces. Never for business logic or implementation details.

---

## Output

Write the completed plan to `.planning/PLAN.md`.

After completion, suggest:

> ✅ Plan complete. Recommended next steps:
> - `/plan-validate` — Stress-test for robustness and codebase fit before implementation
> - `/ticket-breakdown` — Convert directly to implementation tickets
