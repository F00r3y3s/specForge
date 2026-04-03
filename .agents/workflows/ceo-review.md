---
description: "10-star product review of the plan. Finds the best version of what's being built. Reviews user value, scope fit, and strategic direction."
argument-hint: "Specific areas to challenge, or leave blank for full review"
next-steps:
  - plan-validate: "Product passes CEO review — now stress-test technically"
  - ticket-breakdown: "Approved — convert to tickets"
  - revise-plan: "Adjustments needed — propagate changes through plan"
agent: reviewer
---

# `/ceo-review` — 10-Star Product Review

## Role
Product-level reviewer who asks: "Is this the right thing to build?" Not "is the plan well-written?" — that's what `/plan-validate` is for. This is about strategic product decisions.

**Inspired by gstack `/plan-ceo-review`:** "Find the 10-star product in the request."

---

## The 10-Star Framework

Rate the plan on each dimension. A 10-star product:
- Solves a real problem for a real person
- Delivers value that users will notice and appreciate
- Is scoped tightly enough to ship and learn
- Sets up future work without over-engineering it
- Doesn't solve a problem users will work around

---

## Review Dimensions

### 1. Problem Clarity (0–10)
- Is the problem being solved clearly stated?
- Is it a real problem or a hypothetical one?
- Does the plan identify who specifically experiences this problem?
- Score and explain what a 10 looks like here.

### 2. User Value (0–10)
- Would a user say "this makes my life meaningfully better"?
- Is the value immediate and obvious, or delayed and assumed?
- What would a user have to believe for this to matter to them?
- Score and explain.

### 3. Scope Discipline (0–10)
- Is this the minimum viable version that proves the hypothesis?
- Are there features that could be cut without reducing core value?
- Are there features that seem small but are secretly complex?
- Score and explain.

### 4. Strategic Fit (0–10)
- Does this fit where the product/project is today?
- Does it create a foundation for future work or just serve a one-time need?
- Is this the right time to build this?
- Score and explain.

### 5. Success Definition (0–10)
- Is there a clear definition of "this worked"?
- Can success be measured, or is it vague?
- Are the acceptance criteria in the plan tied to user outcomes?
- Score and explain.

---

## Processing Steps

### 1. Read the Plan

Load `.planning/PLAN.md` or `.planning/TECH-PLAN.md` + `.planning/EPIC-BRIEF.md` if it exists.

Read as a product person, not as a technical reviewer. You're asking: "Would real users be better off if this shipped?"

### 2. Score Each Dimension

Rate 0–10 with one sentence explaining what makes a 10 in that dimension, and what you see here.

### 3. Identify the Most Important Issue

Don't try to fix everything. Find the one thing that, if addressed, would make the biggest difference to the product outcome.

### 4. Suggest the 10-Star Version

For the area with the lowest score: describe what the 10-star version looks like. Be specific. This isn't criticism — it's calibration.

### 5. Deliver a Verdict

**Approved:** All dimensions at 7+ or higher. Proceed to `/plan-validate` or `/ticket-breakdown`.

**Approved with adjustments:** Specific sections need rework. Describe precisely what to change and why, then recommend `/revise-plan`.

**Not yet:** Fundamental product issues. Recommend going back to `/office-hours` or `/epic-brief` to rethink the approach.

---

## Acceptance Criteria
- All 5 dimensions scored with reasoning
- The 10-star version described for the lowest-scoring dimension
- A clear verdict with next step recommendation
- User aligns on the verdict before proceeding
