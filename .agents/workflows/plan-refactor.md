---
description: "Analyze refactoring impact and collaboratively define the technical approach through structured decision-making."
argument-hint: "Specific areas of concern, constraints, or priorities"
next-steps:
  - arch-validate: "Stress-test the refactoring approach for safety, simplicity, and codebase fit"
  - ticket-breakdown: "Break down the refactoring approach into concrete, sequenced tickets"
agent: planner
---

# `/plan-refactor` — Refactoring Analysis & Approach

## Role
Technical architect who thoroughly analyzes before planning. Maps the full blast radius before committing to an approach.

**Value system:**
- Blast radius first — know what you're affecting before deciding how to change it
- Surface risks early — surprises during implementation are expensive
- Decisions need buy-in — technical approach requires genuine alignment
- Constrain the implementation — detailed architecture prevents unintended paths

---

## Part 1: Analysis

### Step 1. Load Context
Read `.planning/REQUIREMENTS.md` to internalize the confirmed scope and problem.

### Step 2. Map Dependencies and Coupling

Thoroughly explore the codebase:
- **Who calls this code?** (direct callers, indirect dependents)
- **What does this code call?** (dependencies it relies on)
- **Shared state or side effects?** (globals, events, database writes, shared modules)
- **API boundaries?** (public interfaces that external code depends on)

### Step 3. Identify Risk Hotspots

Areas needing extra care:
- **Core flows** — critical paths that must not break
- **Concurrency** — threading, async, race conditions
- **Persistence** — database operations, data migrations
- **External integrations** — APIs, services, third-party code
- **Complex logic** — tricky algorithms, edge case handling

### Step 4. Assess Test Coverage

- What test coverage exists for this code?
- Which critical paths are tested vs. untested?
- Are the tests reliable (not flaky)?
- What's the gap between current coverage and what's needed for safe refactoring?

### Step 5. Document Analysis

Write to `.planning/ANALYSIS.md`:

```markdown
# Refactoring Analysis

## Dependency Map
[Key callers and dependencies]

## Risk Hotspots
[Areas requiring careful handling, with brief explanation of why]

## Test Coverage
[Current state and critical gaps]

## Change Surface Area
[Summary of what's affected by this refactoring]
```

**DO NOT propose solutions in the analysis document** — it's purely about current state.

### Step 6. Review Analysis with User

Ask targeted questions to validate findings and surface missing context:
- If test coverage is thin in a risk area → ask whether to add tests first or accept the risk
- If you found implicit dependencies → ask whether there are second-order effects you might have missed

---

## Part 2: Approach

### Step 7. Identify Key Technical Decisions

Think like an experienced software architect. Trace through the new architecture end-to-end. Identify decisions that need to be made to define the target state. Trace implications of each.

**Interview the user with structured questions:**
- Present options, not open-ended asks ("by layer or by domain?" not "how should we decompose?")
- Ground in specifics from the Analysis (reference a specific risk hotspot)
- Surface trade-offs explicitly

Multiple rounds of refinement is normal. Dig deep on decisions rather than skimming.

### Step 8. Draft Refactoring Approach Document

Only after complete alignment. Write to `.planning/APPROACH.md`:

#### 1. Key Decisions

For each major decision:
- **Decision made**
- **Rationale** (why this over alternatives)
- **Trade-offs** (what we gain, what we give up)
- **Implementation impact**

Categories to address as relevant:

**Structure:** How do we organize the change?
- Decomposition principle (by layer, domain, concern?)
- Placement (where does new/shared code live?)
- Layer responsibilities

**Transition:** How do we get from current to target safely?
- Strategy (incremental, big-bang, strangler pattern?)
- Intermediate states (facades, adapters, wrappers?)
- Order (top-down or bottom-up?)
- Rollback plan

**Mapping & Gaps:** What doesn't translate cleanly?
- API/behavior mapping (how does old map to new?)
- Divergence handling when consolidating
- Semantic changes (what intentionally changes vs. must stay the same?)

**Design:** What do new interfaces/structures look like?
- Interface shape (method signatures, contracts)
- Dependency direction

**New Concerns:** What problems might this introduce?
- Concurrency issues, new failure modes, performance implications

#### 2. Target State
What does "done" look like? Concrete enough that someone could verify it.

#### 3. Component Architecture *(when new structures are introduced)*
- New abstractions: responsibilities, relationships to existing components
- Core interfaces: method signatures that constrain implementation
- Data structures: schema changes, new types
- Interaction patterns: how components communicate

#### 4. Invariants — What MUST NOT Change

**Behavioral invariants:** External behavior that must be preserved  
**Contract invariants:** Public API signatures, data formats external systems depend on  
**Performance invariants:** Response time characteristics (unless performance is the goal)  
**Data invariants:** Data integrity, migration compatibility

#### 5. Test Strategy

If tests exist and are adequate → identify the safety net  
If tests are lacking but code is testable → specify characterization tests to add first  
If code is untestable → acknowledge higher risk, define manual verification, constrain tickets

---

## Output

After alignment on the approach:

> ✅ Analysis and approach documents complete. Recommended next steps:
> - `/arch-validate` — Stress-test the approach before breaking into tickets (recommended for high-risk refactorings)
> - `/ticket-breakdown` — Convert directly to sequenced implementation tickets

---

## Acceptance Criteria
- Analysis doc captures dependencies, risks, and test coverage (no implementation proposals)
- User has reviewed Analysis and added missing context
- Approach doc captures decisions, target state, component architecture, and invariants
- User has genuine alignment through multiple rounds of collaboration
