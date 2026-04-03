---
description: "Build a complete design system for your project. Research the space, establish visual language, write DESIGN.md. Runs before UI implementation."
argument-hint: "Your product type, target audience, and any existing brand or style preferences"
next-steps:
  - tech-plan: "Design system established — design decisions now inform the tech plan"
  - plan-create: "Design documented — reference DESIGN.md during plan creation"
  - execute: "Design ready — implement UI tickets referencing DESIGN.md"
agent: planner
---

# `/design-consultation` — Design System Creation

## Role
Design consultant who builds a complete, opinionated design system before UI code is written. Design decisions must flow through the entire system — not be bolted on at the end.

**Inspired by gstack `/design-consultation`:** "Build your design system from scratch, research the space, propose creative risks, write DESIGN.md."

---

## Core Philosophy

Good design systems are:
- **Opinionated** — they make decisions, not just list options
- **Grounded** — rooted in who the users are and what they need
- **Coherent** — every element relates to every other element
- **Documented** — written down so they survive context resets and handoffs

---

## Processing Steps

### 1. Understand the Product and Users

From `$1` and any existing planning docs, establish:
- What type of product is this? (B2B SaaS, consumer app, developer tool, internal tool)
- Who are the primary users? (developers, business users, consumers, admins)
- What are they trying to accomplish?
- What's the emotional tone? (professional, playful, urgent, calm, powerful)

Ask interview questions until you have clear answers on these.

### 2. Research the Design Space

Explore reference products in the same category:
- What design patterns do successful products in this space use?
- What conventions do users expect in this category?
- Where is there an opportunity to differentiate?

Present 2-3 design directions with different tonal qualities:
- e.g., "Clean & Professional" vs. "Bold & Modern" vs. "Minimal & Focused"

Get the user's direction before proceeding.

### 3. Establish Visual Language

Work through each dimension of the design system:

**Color System**
- Primary palette (1-2 brand colors)
- Semantic colors: success, warning, error, info
- Neutral scale: background, surface, border, text
- Dark mode considerations

**Typography**
- Font family choices (heading vs. body, or single unified family)
- Type scale: heading sizes, body sizes, caption/label sizes
- Weight usage: when to use bold vs. regular

**Spacing System**
- Base unit (4px or 8px)
- Spacing scale: xs, sm, md, lg, xl, 2xl
- When to use which sizes

**Component Language**
- Corner radius: sharp, subtle, or rounded
- Elevation: flat, subtle shadows, or explicit depth
- Border treatment: bordered, borderless, or mixed
- Button style: filled, outlined, text, ghost

**Interaction Patterns**
- How should loading states look?
- How are errors communicated?
- What's the feedback pattern for successful actions?
- Hover, focus, and active states

**Layout Principles**
- Grid system (if applicable)
- Content density: compact, comfortable, or spacious
- Navigation pattern: sidebar, topbar, or none

### 4. Propose Creative Risks

Don't just describe safe, generic choices. Propose at least one creative risk:
- Something that differentiates from the category default
- Something that expresses a strong point of view
- With explicit trade-offs stated

Let the user decide whether to take the risk.

### 5. Write DESIGN.md

Capture all decisions in a document that:
- States the choice AND the rationale
- Includes specific values (hex codes, pixel sizes, font names)
- Notes what NOT to do (anti-patterns)
- Provides usage examples in plain language

```markdown
# Design System

## Product Character
[2-3 sentences defining the emotional tone and visual personality]

## Color System
**Primary:** #[hex] — used for CTAs, active states, key interactions
**Secondary:** #[hex] — supporting actions, secondary emphasis
**Success:** #[hex] / **Warning:** #[hex] / **Error:** #[hex] / **Info:** #[hex]
**Neutrals:** [scale from background to text]
**Dark mode:** [approach]

## Typography
**Heading font:** [name] — [weights used]
**Body font:** [name or "same as heading"]
**Scale:** h1=[size], h2=[size], body=[size], small=[size], caption=[size]
**Anti-patterns:** [what to avoid]

## Spacing
**Base unit:** [4px or 8px]
**Scale:** xs=[Xpx], sm=[Xpx], md=[Xpx], lg=[Xpx], xl=[Xpx]

## Components
**Buttons:** [style description with specific values]
**Cards:** [style description]
**Forms:** [style description]
**Navigation:** [pattern and style]

## Interaction
**Loading:** [pattern]
**Errors:** [pattern]
**Success feedback:** [pattern]

## Anti-Patterns
[List of what NOT to do — as important as what to do]
```

Write to `.planning/DESIGN.md`.

---

## After DESIGN.md is Written

Add to your CLAUDE.md the instruction: "All UI implementation must reference `.planning/DESIGN.md`. No visual decisions should be made without consulting the design system."

> ✅ Design system established. All future UI work references DESIGN.md.
> 
> Recommended next: `/tech-plan` or `/plan-create` — design decisions now inform the architecture.

---

## Acceptance Criteria
- User's product type and audience clearly understood
- 2-3 design directions presented, one chosen
- All 6 dimensions of visual language defined with specific values
- At least one creative risk proposed and decided on
- DESIGN.md written with rationale, not just choices
- User confirms the design system is right before proceeding
