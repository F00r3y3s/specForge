/**
 * POST /api/ai/chat
 * Streaming RAG-powered chat endpoint.
 *
 * Body: { messages: ChatMessage[], sessionId?: string }
 * Returns: text/plain streaming response
 *
 * Rate Limited: per userId, per subscription tier.
 */
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { streamRAG } from "@/lib/ai/rag";
import { checkRateLimit } from "@/lib/ai/ratelimit";
import { prisma } from "@/lib/db/prisma";
import type { ChatMessage } from "@/lib/ai/types";

export async function POST(request: Request) {
  try {
    const session = await auth();

    // ── Rate limiting ──────────────────────────────────────────────────────
    const userId = session?.user?.id;
    if (!userId) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { subscriptionTier: true, role: true },
    });

    const tier =
      user?.role === "ADMIN"
        ? "ADMIN"
        : user?.subscriptionTier === "PRO"
        ? "PRO"
        : "FREE";

    const { allowed, remaining, reset } =
      await checkRateLimit(userId, tier as any);

    if (!allowed) {
      return NextResponse.json(
        {
          error: "Rate limit exceeded",
          reset: new Date(reset).toISOString(),
          upgrade: tier === "FREE" ? true : false,
        },
        {
          status: 429,
          headers: {
            "X-RateLimit-Remaining": String(remaining),
            "X-RateLimit-Reset": String(reset),
          },
        }
      );
    }

    // ── Parse body ────────────────────────────────────────────────────────
    const { messages = [], sessionId }: { messages: ChatMessage[]; sessionId?: string } =
      await request.json();

    const lastMessage = messages[messages.length - 1];
    if (!lastMessage || lastMessage.role !== "user") {
      return NextResponse.json({ error: "Invalid message format" }, { status: 400 });
    }

    const query = lastMessage.content;
    const history = messages.slice(0, -1).slice(-8); // last 8 messages for context window

    // ── Run RAG + stream ─────────────────────────────────────────────────
    const { stream, citations, usedWorldKnowledge } = await streamRAG(query, history);

    // Persist user message to DB (fire-and-forget)
    if (sessionId) {
      prisma.chatMessage
        .createMany({
          data: [
            {
              role: "USER",
              content: query,
              sessionId,
            },
          ],
        })
        .catch(console.error);
    }

    // ── Stream response with citations in header ─────────────────────────
    const citationsHeader = JSON.stringify(citations.map((c) => ({ id: c.id, title: c.title, url: c.url })));

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Transfer-Encoding": "chunked",
        "X-Citations": citationsHeader,
        "X-RateLimit-Remaining": String(remaining),
        "X-World-Knowledge": usedWorldKnowledge ? "1" : "0",
      },
    });
  } catch (error: any) {
    console.error("/api/ai/chat error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
