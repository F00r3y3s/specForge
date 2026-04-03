# Epic Brief: Problem-Solution Marketplace Evolution

## Summary
PetroHub is evolving from a petroleum-industry Q&A community into a **multi-industry problem-solution marketplace**. Companies and individual professionals across sectors (Oil & Gas, Manufacturing, Finance, Healthcare, Logistics, etc.) will post challenges they face and receive both free community answers and paid expert solutions through a transparent escrow system. The platform adds curated industry content (news feeds, AI-summarized research, community blogs), enhanced professional profiles with gamification, and company/organization pages — all built on a security-first foundation. The AI chatbot becomes a knowledge concierge that draws from both platform data and world knowledge. This creates a self-sustaining ecosystem where knowledge has measurable value: solvers earn money, reputation, and badges; problem-owners get vetted solutions with buyer protection; and the platform earns a 10% commission on paid transactions.

## Context & Problem
**Who's affected:** Industry professionals, technical consultants, and companies across UAE's major sectors who face operational, engineering, or strategic challenges and need expert solutions.

**Where in the product:** The platform's entire identity shifts — from a single-sector Q&A board to a multi-sector knowledge marketplace with monetization, content aggregation, and professional networking features.

**Current pain:** Today, companies search fragmented forums, hire expensive consultants blind, or post on generic platforms (Stack Exchange, LinkedIn) where industry-specific expertise is diluted. There is no trusted marketplace where a pipeline engineer can sell a corrosion fix, a logistics expert can monetize supply chain optimization, or a finance professional can offer regulatory compliance guidance — with transparency and buyer protection built in.

**Why now:** The existing PetroHub platform has 24+ production features already built (auth, posts, answers, voting, RAG AI, search, Stripe, admin). The foundation is mature enough to evolve rather than rebuild. Expanding to multi-industry while the user base is small avoids painful migrations later.

## Scope
**In:**
- Multi-industry categories with sub-categories
- Individual + Company/Organization user accounts
- Free answers + paid solutions with Fiverr/Upwork-style escrow (proposal → inquiry → agree → pay → unlock)
- Stripe Connect marketplace payments (10% platform commission; Stripe processing fees ~2.9%+30¢ deducted from seller's 90% payout)
- Blog/Article hub (official feeds, AI-summarized research, community blogs — each clearly labeled)
- Rich post editor (code blocks, syntax highlighting, @mentions)
- Enhanced profiles (bio, certs, work history, social links, activity dashboard, earnings)
- Leaderboard & gamification (levels, badges, public solution count)
- Anonymous posting for problems and solutions
- AI chat: world-knowledge fallback with disclaimer, Pro-only
- Smart Search: free duplicate detection for everyone
- 2FA, payment method management, privacy settings
- Security hardening (CSP, RBAC, audit logs, encryption)
- Solved-problem display with solver info (initials, badge, level)
- Company profiles and directory

**Out:**
- PayPal integration (V0.2)
- Native mobile apps
- Knowledge graph / Neo4j
- Real-time WebSocket notifications (polling sufficient)
- Multi-language / i18n
- SOC 2 / formal compliance audits
- Video chat / live consultation features

## Success Criteria
- A user can register (individually or with a company), post a problem, receive a paid solution proposal, negotiate via inquiry thread, agree, pay, and view the full solution — end to end
- Solution providers can onboard to Stripe Connect, receive payouts, and see their earnings dashboard
- The blog hub shows at least 3 content streams (official, AI-summarized, community) with category filters
- AI chat answers questions using platform data when available, and world knowledge (with disclaimer) when not
- Security headers pass OWASP ZAP baseline scan with no high-severity findings
- Users can enable 2FA and manage payment methods from settings
- Leaderboard accurately reflects solution counts, levels, and badges
- Anonymous posts show no identifying information anywhere in the UI
- Content moderation blocks inappropriate posts pre-publish; strike system enforces post-publish violations

## Decision Log (prd-validation)
| Decision | Detail |
|----------|--------|
| **Inquiry decay** | Seller inactivity for 7 days auto-cancels inquiry; buyer notified |
| **Anonymous scoring** | Anonymous solutions count toward solver's score but are NOT attributed publicly on leaderboard/profile |
| **Content moderation** | AI-powered pre-publish filter (profanity, NSFW images, hate speech) + severity-based strike system post-publish |
| **Strike system** | Strike 1: warning → Strike 2: 7-day ban → Strike 3: permanent blog ban; severe violations fast-track to Strike 3 |
| **Badge levels** | L1: 0 rep → L2: 100 → L3: 500 → L4: 1,000 → L5: 5,000; badges: NEWCOMER=signup, CONTRIBUTOR=5 answers, EXPERT_SOLVER=10 paid solutions, TOP_SOLVER=50 solutions, TRUSTED=200+ rep + <2 flags, VETERAN=1yr, GOLD=5,000 rep |
| **Stripe fees** | Stripe processing fees (~2.9%+30¢) deducted from seller's 90% payout |
| **2FA enforcement** | Optional generally; **required** before activating Stripe Connect payout account |
| **Smart Search threshold** | 0.70 cosine similarity triggers "similar problems" banner |
