/**
 * Rate Limiter — T6
 *
 * Uses Upstash Redis for distributed rate limiting.
 * Tier limits:
 *   FREE: 10 AI requests per day
 *   PRO:  200 AI requests per day
 *   ADMIN/EXPERT: 1000 per day (effectively unlimited for testing)
 *
 * Falls back to allow-all if UPSTASH_REDIS_REST_URL is not configured (dev mode).
 */
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

// Check if Upstash is configured
const isRedisConfigured =
  !!process.env.UPSTASH_REDIS_REST_URL && !!process.env.UPSTASH_REDIS_REST_TOKEN;

let redis: Redis | null = null;
if (isRedisConfigured) {
  redis = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL!,
    token: process.env.UPSTASH_REDIS_REST_TOKEN!,
  });
}

function makeLimiter(requests: number): Ratelimit | null {
  if (!redis) return null;
  return new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(requests, "1 d"),
    analytics: true,
    prefix: "petrohub:ratelimit",
  });
}

const limiters = {
  FREE: makeLimiter(10),
  PRO: makeLimiter(200),
  EXPERT: makeLimiter(1000),
  ADMIN: makeLimiter(1000),
} as const;

export type SubscriptionTier = "FREE" | "PRO" | "EXPERT" | "ADMIN";

export async function checkRateLimit(
  userId: string,
  tier: SubscriptionTier = "FREE"
): Promise<{ allowed: boolean; remaining: number; reset: number }> {
  const limiter = limiters[tier] ?? limiters.FREE;

  // Dev fallback — allow everything
  if (!limiter) {
    return { allowed: true, remaining: 999, reset: Date.now() + 86400000 };
  }

  const { success, remaining, reset } = await limiter.limit(userId);
  return { allowed: success, remaining, reset };
}
