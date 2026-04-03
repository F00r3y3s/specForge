# PetroHub Ticket Breakdown

## Ticket 1: Foundation & Data Model

**Sequence:** Wave 1 (Foundation)
**Spec Reference:** TECH-PLAN.md (Section 2)
**Dependencies:** None

### Scope
**Included:**
- Update `schema.prisma` with 8 new models (`Company`, `SubCategory`, `Solution`, `SolutionInquiry`, `Transaction`, `Article`, `ContentStrike`, `AuditLog`, `UserBadge`)
- Add new fields to `User`, `Post`, `Answer`, `Category`
- Generate Prisma client and apply database migration
- Update `prisma/seed.ts` with multi-sector categories and subcategories

**Excluded:**
- UI components
- API routes or business logic

### Acceptance Criteria
- Prisma schema compiles and passes `prisma validate`
- Migration succeeds on local database without losing existing user/post data
- Database seeding script completes and generates multi-sector taxonomy

### Verification Steps
- Run: `npx prisma migrate dev`
- Check: Database visualizer to confirm all relations and tables exist
- Expected: All tables created successfully, `Post` ↔ `Solution` relation correct.

---

## Ticket 2: Security Core & 2FA Setup

**Sequence:** Wave 2 (Core)
**Spec Reference:** TECH-PLAN.md (Section 1: 2FA, Security Hardening, Audit Logging)
**Dependencies:** Ticket 1

### Scope
**Included:**
- Next.js Middleware update for security headers (CSP, HSTS, etc.)
- 2FA module using `otplib` and `qrcode`
- API routes: `/api/2fa/setup`, `/api/2fa/verify`, `/api/2fa/disable`
- Settings UI for 2FA toggle and QR code display
- Fire-and-forget `auditLog()` helper and Inngest event for tracking

**Excluded:**
- Stripe Connect enforcement (handled in Stripe ticket)

### Acceptance Criteria
- Security headers are present on all responses
- User can successfully enable 2FA via authenticator app
- Subsequent logins correctly require TOTP
- Audits are persisted asynchronously for sensitive actions

### Verification Steps
- Run OWASP ZAP baseline or curl to check headers
- Walk through 2FA enrollment locally with Google Authenticator
- Observe AuditLog table for login events

---

## Ticket 3: Post Enhancements & Moderation Pipeline

**Sequence:** Wave 2 (Core)
**Spec Reference:** TECH-PLAN.md (Section 1), CORE-FLOWS.md (Flows 2, 4)
**Dependencies:** Ticket 1 (Data Model)

### Scope
**Included:**
- OpenAI Moderation API helper `src/lib/moderation/index.ts`
- Implement inline synchronous content blocking for Posts & Answers
- Modify Post creation and Answer creation APIs to check anonymity flags
- Update Rich Editor (TipTap) to support code blocks, sub-category selection, and anonymity toggle
- Update Leaderboard API to respect anonymity masking and Redis caching

**Excluded:**
- Strikes evaluation system (Ticket 6)

### Acceptance Criteria
- Content failing OpenAI moderation is blocked pre-publish with an inline UI error
- Users can post problems/answers anonymously; UI masks identity completely
- Anonymous posts still credit the underlying user's profile score (hidden publicly)

### Verification Steps
- Try to post profanity text; expect UI rejection
- Post anonymously; check that author initials/name are hidden on the feed and detail page

---

## Ticket 4: Marketplace Solutions & Inquiries

**Sequence:** Wave 3 (Integration)
**Spec Reference:** CORE-FLOWS.md (Flow 5), TECH-PLAN.md (Section 3)
**Dependencies:** Ticket 3 (Post UI)

### Scope
**Included:**
- "Propose Paid/Free Solution" UI and POST `/api/solutions`
- Paid Solutions section on the `Post` detail page UI
- Private Inquiry thread UI (buyer ↔ seller messaging)
- API endpoint for polling `/api/solutions/[id]/inquiries` and creating inquiries
- Inngest job `inquiry.expire` to auto-cancel solutions inactive for > 7 days

**Excluded:**
- Payment and checkout capabilities (handled in Ticket 5)

### Acceptance Criteria
- Experts can post solution proposals (preview text visible, full body locked)
- Problem owner can open an inquiry thread with the seller and exchange messages
- 7-day inactivity triggers solution cancellation and buyer notification

### Verification Steps
- Create a solution proposal as User B on User A's problem
- Login as User A, open inquiry, send message
- Observe DB polling updates locally

---

## Ticket 5: Stripe Connect & Secure Checkout Flow

**Sequence:** Wave 4 (Integration/Payments)
**Spec Reference:** TECH-PLAN.md (Section 1: Stripe & Race Conditions)
**Dependencies:** Ticket 2 (2FA required), Ticket 4 (Marketplace Solutions)

### Scope
**Included:**
- Stripe Connect onboarding `/api/stripe/connect/onboard` (GATED behind 2FA check)
- Stripe Checkout session creation with Idempotency-Key
- Atomic DB status update (`AGREED` → `PAYMENT_PENDING`) on Accept & Pay
- Robust Webhook Handler (`/api/stripe/solution-webhook`): signature verification, idempotent event tracking
- Fallback Inngest retry queue for webhook DB failures
- Solution Unlock UI to display the full body upon completed transaction

### Acceptance Criteria
- User cannot onboard to Stripe Connect without enabling 2FA
- Double-clicking "Accept & Pay" rejects the second request
- Successful payment unlocks the full solution body for the buyer only
- Transaction records are immutable and accurate (including platform fee slice)

### Verification Steps
- Force a failed DB connection during Stripe Webhook and track Inngest retry fallback
- Complete an end-to-end sandbox Stripe checkout, visualizing destination payouts

---

## Ticket 6: Gamification, Badges & Strikes

**Sequence:** Wave 4 (Integration)
**Spec Reference:** TECH-PLAN.md (Section 1)
**Dependencies:** Ticket 1, Ticket 3

### Scope
**Included:**
- Badges evaluation engine `gamification/levels.ts`
- Inngest `badge.evaluate` triggered by reputation changes or paid solutions
- Strike evaluation library processing severity (MINOR=warning, MODERATE=7 day ban, SEVERE=permanent)
- Admin UI tab for viewing strikes queue and resolving disputes

**Excluded:**
- Automated content aggregation

### Acceptance Criteria
- Admin can manually issue strikes, and automated threshold breaches issue them correctly
- Reaching new rep levels automatically issues the correct `UserBadge` assignment
- Leaderboard and Public Profiles display correct dynamic badges

### Verification Steps
- Simulate user hitting 100 rep and check database for new badge
- Admin dashboard confirms strike logic works

---

## Ticket 7: Articles Hub & Automated Aggregation

**Sequence:** Wave 5 (Features)
**Spec Reference:** CORE-FLOWS.md (8, 9), TECH-PLAN.md (Section 1)
**Dependencies:** Ticket 3 (Moderation)

### Scope
**Included:**
- Article Hub UI (Tabs: Industry News, AI Research, Community Blogs)
- Community Blog Editor (same Rich Editor as posts, uses inline moderation)
- `article.aggregate` Inngest cron job (RSS + GNews API) with `urlHash` deduplication
- `article.ai-summarize` Inngest cron job (Perplexity API) for AI-generated reports

**Excluded:**
- Image moderation

### Acceptance Criteria
- Scheduled jobs fetch and parse GNews/RSS into `Article` records safely
- AI research articles correctly display the "🤖 AI-summarized" badge and source links
- Users can publish community blogs (synchronously moderated like posts)

### Verification Steps
- Trigger Inngest aggregators locally via UI/CLI and observe DB population
- Test community blog posting loop with voting (quality score adjustment)

---

## Ticket 8: Profiles & Company Directory

**Sequence:** Wave 5 (Features)
**Spec Reference:** CORE-FLOWS.md (10, 12)
**Dependencies:** T1 (Data Model), T3 (Post UI)

### Scope
**Included:**
- Enhanced User Profile UI (bio, certifications, social links)
- Privacy settings to control profile visibility
- Company creation UI (`/companies/create`) and join via invite code API
- Company Directory (`/companies`) and individual company public pages

**Excluded:**
- Payment method settings UI (Handled in T5)

### Acceptance Criteria
- Users can toggle profile visibility correctly (public vs private)
- Users can create a company and invite others
- Public company pages display the correct aggregated data (posts/solutions linked to company users)

### Verification Steps
- Create a company, generate invite code, join with a second user account
- Verify company badge appears on user's posts.

---

## Ticket 9: AI Fallbacks & UX Polish

**Sequence:** Wave 5 (Features)
**Spec Reference:** CORE-FLOWS.md (7), EPIC-BRIEF.md
**Dependencies:** T3 (Moderation)

### Scope
**Included:**
- RAG Pipeline enhancement: Detect empty vector matches and fallback to OpenAI world-knowledge with required UI disclaimer.
- "Smart Search" detection & zero-results UI (Post this as a new problem CTA).
- Solved Problem display tags (show solver initials, level, and badge publicly on the post).

**Excluded:**
- New background jobs (modifies existing AI endpoints)

### Acceptance Criteria
- AI Chat acknowledges when it's using general world knowledge vs platform data.
- Searching for non-existent terms prompts the user to create a new problem.
- Solved problems prominently highlight the expert who solved them.

### Verification Steps
- Ask the AI a question completely unrelated to existing posts; ensure disclaimer triggers.
- Mark a solution as paid/accepted; ensure the original post displays the solver's tag.

---

## Dependency Diagram

```mermaid
graph TD
  T1[T1: Foundation & Data Model] --> T2[T2: Security Core & 2FA]
  T1 --> T3[T3: Post Enhancements & Moderation]
  T3 --> T4[T4: Marketplace Solutions]
  T2 --> T5[T5: Stripe Connect & Checkout]
  T4 --> T5
  T1 --> T6[T6: Gamification & Strikes]
  T3 --> T6
  T3 --> T7[T7: Articles Hub & Aggregation]
  T1 --> T8[T8: Profiles & Company Directory]
  T3 --> T8
  T3 --> T9[T9: AI Fallbacks & UX Polish]
```

## Execution Waves

**Wave 1 (Parallelizable initialization)**
- **T1:** Foundation & Data Model (Crucial blocker for everything)

**Wave 2 (Core logic and auth structure)**
- **T2:** Security Core & 2FA
- **T3:** Post Enhancements & Moderation

**Wave 3 (Marketplace integration base)**
- **T4:** Marketplace Solutions & Inquiries

**Wave 4 (Payment and State machines)**
- **T5:** Stripe Connect & Secure Checkout Flow
- **T6:** Gamification, Badges & Strikes

**Wave 5 (Isolated feature extension)**
- **T7:** Articles Hub & Automated Aggregation
- **T8:** Profiles & Company Directory
- **T9:** AI Fallbacks & UX Polish
