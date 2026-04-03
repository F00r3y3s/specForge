# Core Flows — PetroHub Problem-Solution Marketplace

> These flows describe user journeys at the product level. No file paths, components, or code.

---

## Flow 1: Registration & Company Setup

Short: A new user registers, optionally creates or joins a company.

**Trigger / Entry point:** User clicks "Sign Up" from the header or a gated action prompt.

**Steps:**
1. User chooses sign-up method: Email/Password, Google, or LinkedIn
   → Form shows name, email, password fields (or OAuth redirect)
2. User fills in basic profile: display name, experience level (Junior / Mid / Senior / Executive)
   → Account created, user lands on onboarding prompt
3. User is asked: "Are you joining as an individual or part of an organization?"
   → **Individual**: Skip to step 5
   → **Organization**: Proceed to step 4
4. User either creates a new company (name, sector, description, logo) or searches/joins an existing one by invite code
   → Company linked to user profile
5. User lands on the homepage dashboard with a welcome banner and quick-start prompts ("Post your first question", "Browse problems", "Explore the AI chatbot")

**Exit:** Homepage dashboard

**Edge cases:**
- Duplicate email → "Account already exists. Log in instead?"
- OAuth user has no password → password field hidden in settings, can set one later
- Company name conflict → suggest existing match, allow creating new if different

---

## Flow 2: Posting a Problem

Short: A user posts an industry problem they need help solving.

**Trigger / Entry point:** "Create Post" button in header or sidebar CTA.

**Steps:**
1. User selects post type: **Problem** or **Solution**
   → Editor form loads with appropriate fields
2. User fills in: title, body (rich editor with code blocks, formatting, images), selects category → sub-category, adds tags (autocomplete + create new)
   → Smart Search runs in background as user types the title, showing similar existing problems
3. User optionally toggles "Post anonymously"
   → Preview updates to show "Anonymous Contributor" instead of their name
4. User clicks "Submit"
   → Post validated, sanitized, saved. Embedding generated in background (Inngest). User redirected to their new post page.
5. Post appears on the homepage feed and under its category

**Exit:** Post detail page

**Edge cases:**
- Smart Search finds duplicates → banner: "Similar problems exist: [links]. Still want to post?"
- Missing required fields → inline validation errors
- Rate limit hit → "You're posting too fast. Try again in X minutes."

---

## Flow 3: Browsing & Searching

Short: A user searches for problems or solutions across sectors.

**Trigger / Entry point:** Search bar in the header (always visible) or category browse pages.

**Steps:**
1. User types a query in the search bar
   → Hybrid search: keyword + semantic vector search runs. Results show instantly with relevance ranking.
2. Results page shows: matching problems with answer/solution counts, vote counts, status badges (Open/Solved), category tags
   → Sidebar filters: Sort (Relevance, Newest, Most Voted, Unanswered), Category, Sub-category
3. If results exist, user clicks a result → problem detail page
4. If NO results, page shows: "No matching problems found" + prominent CTA: **"Post this as a new problem"** (query pre-filled in post form) + "Ask PetroBot AI" button

**Exit:** Problem detail page or new post form

**Edge cases:**
- Empty query → shows trending/popular posts
- Very broad query → paginated results (15 per page)

---

## Flow 4: Providing a Free Solution/Answer

Short: A user contributes a free answer to an existing problem.

**Trigger / Entry point:** "Post Your Answer" section at the bottom of a problem detail page.

**Steps:**
1. User writes their answer in the rich editor (code blocks, formatting, images)
   → Preview available
2. User optionally toggles "Post anonymously"
3. User clicks "Submit Answer"
   → Answer saved, appears in the answers list sorted by votes. Problem author gets a notification.
4. Problem author can click "Accept Answer" on the best one
   → Problem status changes to "SOLVED". Solver gets +15 reputation. Solved banner shows solver's name (or "Anonymous"), badge, and level.

**Exit:** Problem detail page with new answer visible

**Edge cases:**
- User tries to answer their own question → allowed but cannot accept own answer
- Duplicate answer content → no blocking, but community can downvote

---

## Flow 5: Providing a Paid Solution (Seller Side)

Short: An expert proposes a paid solution to a problem, negotiates, and receives payment.

**Trigger / Entry point:** "Propose a Paid Solution" button on the problem detail page.

**Steps:**
1. User clicks "Propose Paid Solution"
   → Form opens: solution preview (partial description visible to buyer), full solution body (hidden until payment), price (USD), optional anonymity toggle
2. User fills in the proposal and sets their price
   → Proposal validated. If user hasn't onboarded to Stripe Connect yet, they're prompted to set up payouts first.
3. Proposal appears on the problem page under "Paid Solutions" section
   → Shows: preview text, price, seller info (or "Anonymous"), seller's badge/level/solution count
4. When a buyer shows interest (starts inquiry), seller receives a notification
   → Seller responses in the private inquiry thread
5. When both parties agree (buyer clicks "Accept & Pay"), payment processes via Stripe Connect
   → Seller receives 90% payout. Full solution content unlocks for the buyer.
6. Problem gets tagged "Solution Provided" with solver info visible publicly

**Exit:** Problem detail page (updated with solved status)

**Edge cases:**
- Seller hasn't set up Stripe Connect → redirect to onboarding before proposal can be posted
- Seller goes silent → inquiry auto-expires after 7 days of inactivity; buyer notified, proposal moves to CANCELLED
- Buyer disputes → status moves to DISPUTED, admin reviews
- Seller cancels → proposal removed, no charges

---

## Flow 6: Purchasing a Paid Solution (Buyer Side)

Short: A problem owner evaluates, negotiates, and purchases a paid solution.

**Trigger / Entry point:** Browsing the "Paid Solutions" section on a problem they own or are interested in.

**Steps:**
1. Buyer sees paid solution proposals: preview text, price, seller credentials (badges, level, past solution count)
   → Can compare multiple proposals
2. Buyer clicks "Inquire" on a proposal
   → Private messaging thread opens between buyer and seller. Buyer can ask clarifying questions about what's included.
3. After back-and-forth, buyer is satisfied
   → Buyer clicks "Accept & Pay" on the proposal
4. Stripe Checkout opens with the solution price. Buyer completes payment.
   → Payment confirmed. Full solution body is revealed. Transaction recorded.
5. Problem status updates to "Solved". Solver's profile updates (solution count +1, reputation gain, possible badge unlock).

**Exit:** Problem detail page with full solution visible

**Edge cases:**
- Multiple paid proposals on same problem → buyer can inquire with several, pay for one (or multiple)
- Payment fails → "Payment failed. Please try again." Solution remains locked.
- Buyer already purchased this solution → "You already own this solution" with content visible

---

## Flow 7: AI Chat (PetroBot)

Short: A Pro user asks the AI chatbot a question and gets an answer grounded in platform data or world knowledge.

**Trigger / Entry point:** "PetroBot" nav item in the header (Pro users only, others see upgrade prompt).

**Steps:**
1. User opens chat interface. Sidebar shows past conversation sessions.
   → Can create new session or resume existing one.
2. User types a question (e.g., "How to fix pipeline corrosion in offshore wells?")
   → System embeds query, searches platform posts via pgvector
3. **If matches found**: AI answers using platform data with `[Post N]` citations and source links
   → Citations appear as clickable badges below the answer
4. **If no matches**: AI generates an answer using world knowledge
   → Response is prefixed with: "💡 *No matching community posts found. This answer is generated from general industry knowledge and should be independently verified.*"
5. User can continue the conversation with follow-up questions
   → Full conversation history maintained

**Exit:** Chat stays open for continued use

**Edge cases:**
- Free user tries to access → sees "Pro Feature" lock screen with upgrade CTA
- Rate limit hit → "You've reached your daily limit (200 queries). Resets tomorrow."
- API error → "Something went wrong. Please try again."

---

## Flow 8: Blog / Article Hub

Short: Users browse official news, AI-summarized research, and community-authored articles.

**Trigger / Entry point:** "Articles" nav item in the header.

**Steps:**
1. User lands on the article hub with three tabs: **"Industry News"** / **"AI Research"** / **"Community Blogs"**
   → Default tab: Industry News
2. User filters by category/sector, searches by keyword
   → Results update. Each article card shows: title, excerpt, source label, date, category
3. **Industry News tab**: Aggregated articles from official sources. Each labeled with source name and link.
4. **AI Research tab**: AI-summarized reports. Each prominently labeled: "🤖 AI-summarized from [source names]". Source links provided.
5. **Community Blogs tab**: User-authored articles. Shows author name, quality score, read count. Low-quality content (negative score) is de-prioritized or flagged.
6. User clicks an article → full article page with reading experience

**Exit:** Article detail page

**Edge cases:**
- Community blog gets flagged for low quality → quality score decreases, below threshold = hidden + author penalized
- AI summary hallucinates → disclaimer plus link to original sources for verification

---

## Flow 9: Writing a Community Blog

Short: A user writes and publishes a blog post.

**Trigger / Entry point:** "Write Article" button on the Community Blogs tab.

**Steps:**
1. User opens the article editor (same rich editor as posts: code blocks, images, formatting)
   → Fields: title, body, cover image, category, tags
2. User writes their article and clicks "Publish"
   → Article is saved with `sourceType: COMMUNITY`, initial quality score of 0
3. Article appears in the Community Blogs tab
   → Community can upvote/downvote to affect quality score
4. High-quality articles (score > threshold) get featured on the main feed
   → Author earns reputation for positive engagement

**Exit:** Published article page

**Edge cases:**
- **Content moderation (pre-publish):** AI-powered filter scans for profanity, hate speech, and NSFW images before publishing. Violating content is blocked with a clear rejection reason.
- **Strike system (post-publish, severity-based):**
  - Minor violation (spam, low quality) → Strike 1: warning notification
  - Repeated minor or moderate violation → Strike 2: 7-day blog posting restriction
  - Severe violation (hate speech, explicit content) → Strike 3: permanent blog ban + admin review
  - Severity-based fast-track: single severe violation can jump directly to Strike 3
- Community downvotes below threshold (–10 score) → article auto-hidden, author notified

---

## Flow 10: Enhanced Profile & Settings

Short: User manages their professional profile, security, payments, and privacy.

**Trigger / Entry point:** Avatar menu → "Profile" or "Settings" in the header.

**Steps:**
1. **Profile tab**: User edits bio, certifications (add/remove), work history, social links (LinkedIn, Twitter, website)
   → Changes save and update public profile
2. **Activity dashboard**: Shows tabs — My Posts, My Answers, My Solutions, My Articles, My Earnings (paid solution payouts)
   → Each tab shows relevant items with stats
3. **Security settings**: Enable/disable 2FA (scan QR code with authenticator app), download backup codes, change password
   → 2FA enrollment requires confirming a code
4. **Payment settings**: Add/remove payment cards. Set up Stripe Connect for receiving payouts. View transaction history.
   → Stripe Connect onboarding opens in new tab
5. **Privacy settings**: Toggle profile visibility (Public / Registered users only / Private), toggle activity visibility
   → Saved immediately
6. **Subscription**: View current plan, upgrade/downgrade, billing history
   → Stripe billing portal for changes

**Exit:** Settings page (persisted state)

**Edge cases:**
- User disables 2FA → requires current 2FA code to confirm
- Stripe Connect onboarding: user must enable 2FA **before** completing payout setup (2FA required at this step, even if optional elsewhere)
- Stripe Connect onboarding incomplete → "Payout setup incomplete. You can't post paid solutions until finished."

---

## Flow 11: Leaderboard & Gamification

Short: Users track their ranking and earn badges.

**Trigger / Entry point:** "Leaderboard" nav item in the header.

**Steps:**
1. User sees leaderboard: ranked list of top solvers
   → Filter by: All-time / Monthly / Weekly. Filter by sector/category.
2. Each entry shows: rank, avatar (or "Anonymous"), name, level, badge icons, solution count, reputation
3. User clicks a profile → lands on that user's public profile page
   → Shows: level, badges, solution count, reputation, public activity

**Exit:** User profile or back to leaderboard

**Edge cases:**
- Anonymous solutions: still count toward solver's reputation and level score. The leaderboard shows the solver's total score, but the individual anonymous post is NOT attributed to them publicly on the leaderboard entry or profile activity.
- User with private profile on leaderboard → shows username + stats but no detailed profile link
- Ties → sorted by reputation, then by join date

---

## Flow 12: Company Profile

Short: A user views or manages their company page.

**Trigger / Entry point:** Company name link on posts/solutions, or "Companies" directory page.

**Steps:**
1. Company page shows: name, sector, description, logo, member count
   → Lists: problems posted by the company, solutions provided, company stats
2. Company admin (creator) can edit details and manage members
   → Invite via email or invite code
3. Users can browse the company directory by sector

**Exit:** Company profile page

**Edge cases:**
- Company with no public posts → "This company hasn't posted yet"
- User leaves a company → their old posts remain linked unless they choose to unlink
