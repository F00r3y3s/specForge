# Tech Plan — PetroHub Problem-Solution Marketplace

---

## Section 1: Architectural Approach

### Overview
We evolve PetroHub within its existing stack — no paradigm shifts, no rewrites. Every new capability is layered onto the Next.js 16 / Prisma / PostgreSQL / Inngest foundation. The guiding constraint is: complexity must be justified; simplicity is the default.

### Core Stack (Unchanged)
- **Framework:** Next.js 16 App Router + React 19 Server Components
- **Database:** PostgreSQL + Prisma ORM + pgvector extension
- **Auth:** NextAuth v5 (Credentials + Google + LinkedIn), JWT sessions
- **Background Jobs:** Inngest (event-driven + scheduled functions)
- **Rate Limiting:** Upstash Redis
- **AI:** OpenAI (GPT-4o-mini for chat/enrichment, text-embedding-3-small for vectors)
- **Payments:** Stripe (subscriptions — kept as-is)
- **UI:** shadcn/ui + Tailwind v4

### New Architectural Layers

#### Marketplace Payments — Stripe Connect Express
Stripe Connect Express is used for seller onboarding and marketplace payouts. The platform creates a Connected Account per seller via the Stripe API. On solution purchase, a PaymentIntent is created with `transfer_data` routing 90% to the seller's Connected Account. Stripe handles KYC, tax compliance, and international payouts. Stripe processing fees (~2.9%+30¢) are deducted from the seller's 90%. The platform retains 10% gross.

#### Content Moderation — OpenAI Moderation API (Synchronous)
All user-generated text content (posts, solutions, articles) is passed through the OpenAI Moderation API (free) *synchronously* before publishing. The API returns category scores (hate, violence, sexual, self-harm, etc.). Content scoring above threshold is blocked pre-publish inline (preventing DB write) with a reason message returned to the UI. Image moderation is deferred to V0.2. Post-publish strike system is handled by community flagging + admin review triggers.

#### News Aggregation — RSS + GNews Free Tier
A scheduled Inngest function runs hourly to fetch industry news across all platform sectors (Oil & Gas, Manufacturing, Finance, Healthcare, Logistics, Energy, Construction, Technology). Sources: free RSS feeds from sector-relevant publishers (Reuters, BBC Business, TechCrunch, Healthcare IT News, Logistics Management, etc.) + GNews API free tier (100 req/day) for structured keyword-based queries per category. Fetched items are stored as `Article` records with `sourceType: OFFICIAL`. Duplicate detection via URL hashing prevents re-importing the same article.

#### AI Research Summaries — Perplexity API
A separate Inngest function (triggered on demand or scheduled daily per category) queries the Perplexity API with a sector-specific research prompt. Perplexity performs real-time web search and returns a factual summary with inline citations. The result is stored as an `Article` with `sourceType: AI_SUMMARY`, with source URLs extracted from citations. All such articles display a prominent "🤖 AI-summarized" label with source links. This is a V0.1 platform-wide feature; restriction to Pro users is a future consideration.

#### Two-Factor Authentication — TOTP (otplib)
TOTP-based 2FA using the `otplib` library. On enrollment: generate a secret, encrypt it at the application layer (AES-256 via Node.js `crypto` module, using a `TOTP_ENCRYPTION_KEY` env var), store encrypted in `User.twoFactorSecret`. Generate a QR code with the `qrcode` package for authenticator app scanning. On login with 2FA enabled: validate the submitted TOTP code against the decrypted secret before granting session. 2FA is **required** server-side before activating a Stripe Connect payout account (enforced in the Connect onboarding API route).

#### Inquiry Messaging — Database Polling
Private buyer-seller inquiry threads use database polling (consistent with the existing notification polling pattern). The inquiry page polls `/api/solutions/[id]/inquiries` every 5 seconds to fetch new messages. No WebSockets or real-time infra needed for V0.1.

#### Audit Logging — Inngest Fire-and-Forget
All sensitive actions (auth events, payments, admin actions, CRUD on sensitive models) emit an Inngest event that asynchronously writes an `AuditLog` record. This keeps the main request path fast and ensures audit writes survive even if the main operation partially fails.

#### Leaderboard — On-Demand Query with Redis Cache
Leaderboard rankings are computed via a Prisma query ordered by `solutionCount` then `reputation`. Results are cached in Upstash Redis with a 5-minute TTL. Cache is invalidated when a user's `solutionCount` or `reputation` changes. Avoids heavy repeated DB queries on a popular page.

#### Security Hardening — Middleware Layer
A Next.js middleware intercepts all requests to inject security headers:
- `Content-Security-Policy` (strict: script-src 'self', style-src 'self' 'unsafe-inline', img-src 'self' data: https)
- `Strict-Transport-Security` (max-age=31536000; includeSubDomains)
- `X-Frame-Options: DENY`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy` (camera=(), microphone=(), geolocation=())

All server actions include server-side RBAC checks. No trust is placed in client-side role state.

### Trade-offs Accepted
| Decision | Trade-off Accepted |
|----------|-------------------|
| Polling for inquiries | Slightly stale (5s lag) — acceptable for V0.1; WebSockets in future |
| Image moderation deferred | Minor content risk on images; mitigated by community flagging |
| GNews free tier (100 req/day) | ~12 category queries/hour max; upgrade when volume demands |
| Leaderboard Redis cache (5 min) | Scores may lag by up to 5 minutes — acceptable for a leaderboard |
| Perplexity API cost | Low usage (scheduled, not per-user); ~$5–20/mo estimated |

---

## Section 2: Data Model

### New Entities

**Company** — Optional org profile users can create or join via invite code.
```
id, name, sector, description, logo, website
verified (Boolean, admin-set), inviteCode (unique, auto-generated)
→ users[], posts[], solutions[]
```

**SubCategory** — Second-level taxonomy under each Category.
```
id, name, slug, description, categoryId
→ posts[], articles[]
```

**Solution** — Marketplace-style proposal (free or paid). Separate from community Answer.
```
id, body (Text), previewText (Text — visible before purchase)
problemId → Post, authorId → User, companyId → Company (nullable)
isFree (Boolean), price (Float, nullable), isAnonymous (Boolean)
status: PROPOSED | INQUIRING | AGREED | PAYMENT_PENDING | PAID | DISPUTED | CANCELLED
embedding: vector(1536) — for semantic search on solutions
→ inquiries[], transactions[]
```

**SolutionInquiry** — Private threaded messages between buyer and seller.
```
id, solutionId → Solution, senderId → User
message (Text), createdAt
```

**Transaction** — Immutable payment record per solution purchase.
```
id, buyerId → User, solutionId → Solution
amount, platformFee (10%), sellerPayout (90% minus Stripe fees)
stripePaymentIntentId (unique), stripeEventId (unique nullable - for webhook idempotency), status: PENDING | COMPLETED | REFUNDED
createdAt
```

**Article** — Unified content model for all three article streams.
```
id, title, body (Text), excerpt, coverImage
sourceType: OFFICIAL | AI_SUMMARY | COMMUNITY
sourceUrl (nullable), sourceName (nullable)
sourceUrls (JSON — array of citation URLs for AI_SUMMARY)
urlHash (unique — SHA-256 of sourceUrl, for deduplication of aggregated articles)
categoryId → Category, subCategoryId → SubCategory (nullable)
authorId → User (nullable — null for OFFICIAL and AI_SUMMARY)
isPublished (Boolean), isFeatured (Boolean)
qualityScore (Int, default 0), viewCount (Int)
createdAt, updatedAt
→ tags[]
```

**ContentStrike** — Per-user violation record for the strike system.
```
id, userId → User
reason (Text), severity: MINOR | MODERATE | SEVERE
targetType (String — "POST" | "ARTICLE" | "SOLUTION")
targetId (String), isActive (Boolean)
resolvedAt (nullable), createdAt
```

**AuditLog** — Immutable security audit trail. Never deleted.
```
id, userId (nullable — null for unauthenticated events)
action (String — e.g. "LOGIN", "SOLUTION_PURCHASED", "STRIKE_ISSUED")
targetType (nullable), targetId (nullable)
metadata (JSON Text), ipAddress, userAgent, createdAt
```

**UserBadge** — Awarded badges per user.
```
id, userId → User, badge: NEWCOMER | CONTRIBUTOR | EXPERT_SOLVER | TOP_SOLVER | TRUSTED | VETERAN | GOLD_CONTRIBUTOR
earnedAt
@@unique([userId, badge])
```

### Modifications to Existing Models

**User** — Add fields:
```
companyId → Company (nullable)
bio (Text), certifications (JSON Text), workHistory (JSON Text), socialLinks (JSON Text)
profileVisibility: PUBLIC | REGISTERED_ONLY | PRIVATE
twoFactorEnabled (Boolean), twoFactorSecret (AES-256 encrypted String, nullable)
level (Int, default 1), solutionCount (Int, default 0)
stripeConnectAccountId (nullable — seller's Connect account)
→ solutions[], inquiries[], buyerTransactions[], articles[], badges[], strikes[]
```

**Post** — Add fields:
```
isAnonymous (Boolean, default false)
subCategoryId → SubCategory (nullable)
→ solutions[] (marketplace solutions linked to this problem)
```

**Answer** — Add field:
```
isAnonymous (Boolean, default false)
```

**Category** — Add relation:
```
→ subCategories[], articles[]
```

### Key Relationships Summary
```
User ──┬── posts (Problem/Solution Posts)
       ├── answers
       ├── solutions (marketplace proposals)
       ├── buyerTransactions
       ├── articles (community blogs)
       ├── badges[]
       ├── strikes[]
       └── company (optional)

Post (Problem) ──┬── answers[] (community)
                 └── solutions[] (marketplace)

Solution ──┬── inquiries[] (private thread)
           └── transactions[]
```

---

## Section 3: Component Architecture

### New Pages & Routes

**Public Pages (no auth required):**
```
/articles                    → Article hub (3 tabs: Industry News, AI Research, Community Blogs)
/articles/[id]               → Article detail page (full read view)
/companies                   → Company directory (browse by sector)
/companies/[id]              → Company public profile
/users/[id]                  → Public user profile (respects privacy settings)
/leaderboard                 → Rankings (filterable: All-time/Monthly/Weekly + sector)
```

**Protected Pages (auth required):**
```
/(protected)/articles/write         → Community blog editor
/(protected)/companies/create       → Create new organization
/(protected)/settings/security      → 2FA setup, password change
/(protected)/settings/payments      → Payment methods, Stripe Connect onboarding, transaction history
/(protected)/settings/privacy       → Profile visibility controls
/(protected)/settings/notifications → Email + in-app notification preferences
```

**Modifications to Existing Pages:**
```
/(protected)/profile         → Extended with: bio, certifications, work history, social links, activity dashboard tabs (Posts/Answers/Solutions/Articles/Earnings)
/posts/[id]                  → Extended with: Paid Solutions section, Propose Paid Solution button, Inquiry thread panel
/posts/new                   → Editor enhanced: code blocks, syntax highlighting, sub-category selector, anonymity toggle
/search                      → Extended with "Post this as a problem" CTA on zero results
/admin                       → Extended with: strikes management, content moderation queue, company verification
```

### New API Routes

**Company:**
```
POST   /api/companies                    → Create company
GET    /api/companies                    → List/search companies
GET    /api/companies/[id]               → Get company details
PATCH  /api/companies/[id]               → Update company (admin only)
POST   /api/companies/[id]/join          → Join via invite code
POST   /api/companies/[id]/invite        → Regenerate invite code
```

**Marketplace Solutions:**
```
POST   /api/solutions                    → Create solution proposal
GET    /api/solutions/[id]               → Get solution (full body only if purchased or author)
PATCH  /api/solutions/[id]/status        → Update solution status (AGREED/CANCELLED/DISPUTED)
GET    /api/solutions/[id]/inquiries     → Fetch inquiry messages (polling endpoint)
POST   /api/solutions/[id]/inquiries     → Send inquiry message
```

**Stripe Connect + Solution Payments:**
```
POST   /api/stripe/connect/onboard       → Create Connect account, return onboarding URL
GET    /api/stripe/connect/status        → Check seller onboarding completion
POST   /api/stripe/solution-checkout     → Create Stripe Checkout session for a solution
POST   /api/stripe/solution-webhook      → Handle payment events (unlock solution, record transaction)
```

**Articles:**
```
POST   /api/articles                     → Create community blog post
GET    /api/articles                     → List articles (filter: sourceType, category, search)
GET    /api/articles/[id]                → Get article + increment viewCount
PATCH  /api/articles/[id]                → Update community article (author only)
POST   /api/articles/[id]/vote           → Upvote/downvote article (affects qualityScore)
POST   /api/admin/articles/aggregate     → Trigger manual aggregation run (admin)
```

**Security & Auth:**
```
POST   /api/2fa/setup                    → Generate TOTP secret + QR code
POST   /api/2fa/verify                   → Verify code and enable 2FA
DELETE /api/2fa/disable                  → Disable 2FA (requires current TOTP code)
POST   /api/2fa/backup-codes             → Generate backup codes
```

**Moderation & Strikes:**
```
POST   /api/admin/strikes                → Issue a strike (admin)
PATCH  /api/admin/strikes/[id]/resolve   → Resolve a strike
GET    /api/admin/moderation-queue       → List pending moderation items
```

### New Background Jobs (Inngest)

```
article.aggregate        → Scheduled hourly: fetch RSS feeds + GNews API per sector category; dedup by urlHash; persist OFFICIAL articles
article.ai-summarize     → Scheduled daily per category: query Perplexity API; persist AI_SUMMARY articles with sourceUrls
solution.embed           → Triggered on solution.created: embed solution body via OpenAI; save vector to Solution.embedding
inquiry.expire           → Scheduled every 6 hours: find INQUIRING solutions with last message >7 days old; auto-cancel; notify buyer
badge.evaluate           → Triggered on reputation.changed + solution.paid: evaluate badge conditions per user; issue new badges
article.quality-check    → Triggered on article.vote: if qualityScore < -10, auto-hide article + notify author
strike.evaluate          → Triggered on moderation.violation_found: determine severity; issue ContentStrike; escalate if threshold hit
stripe.webhook.retry     → Triggered on stripe webhook failure to retry parsing and updating status with exponential backoff
```

### New Lib Modules

```
src/lib/moderation/index.ts         → OpenAI Moderation API wrapper; returns {flagged, categories, scores}
src/lib/moderation/strikes.ts       → Strike issuance logic; severity classification; escalation rules
src/lib/articles/aggregator.ts      → RSS parser (rss-parser pkg) + GNews API client; URL hash dedup
src/lib/articles/ai-summarizer.ts   → Perplexity API client; formats response with citations for storage
src/lib/gamification/levels.ts      → Level thresholds; badge trigger evaluation; exposed as evaluateBadges(userId)
src/lib/security/audit.ts           → auditLog(action, userId, meta) helper; wraps Inngest event emit
src/lib/security/2fa.ts             → generateSecret(), verifyToken(), encryptSecret(), decryptSecret()
src/lib/security/headers.ts         → CSP + security header config object consumed by middleware.ts
src/lib/stripe/connect.ts           → createConnectAccount(), createSolutionCheckout(), computePayout()
```

### Integration with Existing Components

| Existing Component | How It Changes |
|-------------------|----------------|
| `src/middleware.ts` | Extended with security headers from `headers.ts`; 2FA route guard |
| `src/lib/ai/rag.ts` | Updated prompt: world-knowledge fallback; "add this problem" suggestion |
| `src/lib/inngest/functions.ts` | 8 new Inngest functions added alongside existing `embedPost`/`enrichPost` |
| `src/app/actions/post.ts` | Fires `content.moderate` event after post creation |
| `src/components/editor/` | TipTap enhanced: code-block-lowlight, sub-category field, anonymity toggle |
| `src/app/admin/` | New tabs: strikes queue, moderation queue, company verification |
| `prisma/seed.ts` | Expanded: multi-sector categories + sub-categories seeded |

### Data Flow — Solution Purchase (Critical Path & Best Practices)

```
Buyer clicks "Accept & Pay"
  → POST /api/stripe/solution-checkout 
    ↳ Idempotency-Key passed (prevents duplicate sessions)
    ↳ Atomic DB update: Solution.status from AGREED → PAYMENT_PENDING (prevents double-click race conditions)
  → Stripe Checkout session created (PaymentIntent with transfer_data to seller ConnectAccount)
  → Buyer completes payment on Stripe-hosted page
  → Stripe sends webhook → POST /api/stripe/solution-webhook
    ↳ Best Practices Enforced:
       1. Verify Webhook Signature using Stripe SDK and raw body
       2. Idempotency Check: Validate event.id isn't duplicate in db (Transaction.stripeEventId)
       3. Fast 200 OK: Acknowledge receipt early
       4. State Transition: Atomic transition of Transaction(COMPLETED) → Solution(PAID)
       5. Fallback: Inngest queue for retry if DB update fails 
  → Inngest: emit badge.evaluate(sellerId) + audit.log(SOLUTION_PURCHASED)
  → Buyer's next fetch of GET /api/solutions/[id] returns full body (access gate: Solution(PAID) or Transaction(COMPLETED) fallback)
```

