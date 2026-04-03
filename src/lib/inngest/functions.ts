import { inngest } from "./client";
import { prisma } from "@/lib/db/prisma";
import { embed } from "@/lib/ai/provider";

// ── Job 1: embed-post ──────────────────────────────────────────────────────
// @ts-ignore
export const embedPost = inngest.createFunction(
  { id: "embed-post" },
  { event: "post.created" },
  // @ts-ignore
  async ({ event, step }) => {
    const { postId } = event.data;

    const post = await step.run("fetch-post", async () =>
      prisma.post.findUnique({ where: { id: postId } })
    );

    if (!post) throw new Error("Post not found");

    const textToEmbed = `${post.title}\n\n${post.body}`;

    const embedding = await step.run("generate-embedding", async () =>
      embed(textToEmbed)
    );

    await step.run("save-embedding", async () => {
      const vectorStr = `[${embedding.join(",")}]`;
      await prisma.$executeRawUnsafe(
        `UPDATE "Post" SET embedding = $1::vector WHERE id = $2`,
        vectorStr,
        postId
      );
    });

    return { postId, embedded: true };
  }
);

// ── Job 2: enrich-post ─────────────────────────────────────────────────────
// Triggered after embed completes. Generates AI insights stored on the post.
// @ts-ignore
export const enrichPost = inngest.createFunction(
  { id: "enrich-post", retries: 2 },
  { event: "post.created" },
  // @ts-ignore
  async ({ event, step }) => {
    const { postId } = event.data;

    const post = await step.run("fetch-post", async () =>
      prisma.post.findUnique({
        where: { id: postId },
        include: { category: true, tags: true },
      })
    );

    if (!post || post.aiEnrichment) return { postId, skipped: true };

    const enrichment = await step.run("generate-enrichment", async () => {
      // Dynamic import to avoid importing openai at build time
      const { ai } = await import("@/lib/ai/provider");
      const prompt = `You are an expert petroleum engineer. Analyze this post and provide:
1. A brief summary (2-3 sentences)
2. Key technical concepts mentioned
3. Suggested related topics to explore

Post Title: ${post.title}
Category: ${post.category.name}
Tags: ${post.tags.map((t: { name: string }) => t.name).join(", ")}
Content: ${post.body.replace(/<[^>]*>/g, "").slice(0, 1500)}

Respond in JSON format:
{
  "summary": "...",
  "concepts": ["...", "..."],
  "relatedTopics": ["...", "..."]
}`;

      return ai.complete(
        [
          { role: "system", content: "You are a petroleum engineering expert assistant." },
          { role: "user", content: prompt },
        ],
        { temperature: 0.3, maxTokens: 600 }
      );
    });

    await step.run("save-enrichment", async () =>
      prisma.post.update({
        where: { id: postId },
        data: { aiEnrichment: enrichment },
      })
    );

    return { postId, enriched: true };
  }
);

// ── Job 3: audit-log ─────────────────────────────────────────────────────────
// Asynchronous security audit trail persistence
// @ts-ignore
export const auditLog = inngest.createFunction(
  { id: "audit-log", retries: 3 },
  { event: "audit.log" },
  // @ts-ignore
  async ({ event, step }) => {
    const data = event.data;

    await step.run("save-audit", async () => {
      await prisma.auditLog.create({
        data: {
          action: data.action,
          userId: data.userId || null,
          targetType: data.targetType || null,
          targetId: data.targetId || null,
          metadata: data.metadata || null,
          ipAddress: data.ipAddress || null,
          userAgent: data.userAgent || null,
        },
      });
    });

    return { logged: true, action: data.action };
  }
);
