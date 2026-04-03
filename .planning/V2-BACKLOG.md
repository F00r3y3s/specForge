# PetroHub — V2 Backlog & Deferred Items

This document tracks technical debt, feature ideas, and architectural changes explicitly deferred to later versions.

## Moderation & Safety
- **In-House Moderation Engine:** Replace OpenAI Moderation API with a localized, self-hosted LLM or fast text-classification engine (e.g., local fastText model or huggingface transformer) to drastically reduce costs at scale (50k+ users).
- **Image Moderation:** Add scanning for NSFW or inappropriate images uploaded by users. 

## Real-Time & Performance
- **WebSocket Infrastructure:** Upgrade from database polling to WebSockets/SSE for real-time `SolutionInquiry` messaging.
- **Advanced Caching:** Implement deeper Redis caching layers for heavily trafficked feeds and queries beyond just the leaderboard.

## Payments & Marketplace
- **PayPal Integration:** Add PayPal as an alternative to Stripe Connect for global solution providers and buyers.
- **Image/Attachment Previews:** Allow sellers to upload blurred/watermarked preview images for their Paid Solutions before unlock.
- **Dispute Resolution Flow:** Build a dedicated UI/admin pane for managing disputed solution transactions.
