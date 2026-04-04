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

// ── Job 4: badge-evaluate ───────────────────────────────────────────────────
// @ts-ignore
export const evaluateBadge = inngest.createFunction(
  { id: "evaluate-badge", retries: 1 },
  { event: "badge.evaluate" },
  // @ts-ignore
  async ({ event, step }) => {
    const { userId } = event.data;
    
    const newBadges = await step.run("evaluate", async () => {
      const { evaluateUserBadges } = await import("@/lib/gamification/levels");
      return evaluateUserBadges(userId);
    });

    return { userId, newBadges };
  }
);

// ── Job 5: article-aggregate ────────────────────────────────────────────────
// @ts-ignore
export const aggregateArticles = inngest.createFunction(
  { id: "aggregate-articles" },
  { cron: "0 * * * *" }, // Run every hour
  // @ts-ignore
  async ({ step }) => {
    // Stub for RSS / API pull for GNews or Oil&Gas News
    const articlesFound = await step.run("fetch-rss", async () => {
      return [
        {
          title: "New Offshore Drilling Regulations in the North Sea",
          excerpt: "Governments establish new framework for offshore sustainability...",
          body: "Full content of the new offshore drilling regulations...",
          urlHash: "hash-offshore-" + Date.now(), // Fake hash
          sourceUrl: "https://example.com/news/1",
          sourceName: "Global Oil News",
        }
      ];
    });

    await step.run("save-articles", async () => {
      // Create or ensure category exists
      let category = await prisma.category.findFirst({ where: { slug: "industry-news" } });
      if (!category) {
        // Fallback to first available category if creation logic demands it,
        // or create it if not found.
        category = await prisma.category.findFirst();
      }
      
      if (!category) return;

      for (const article of articlesFound) {
        await prisma.article.upsert({
          where: { urlHash: article.urlHash },
          update: {},
          create: {
            title: article.title,
            excerpt: article.excerpt,
            body: article.body,
            sourceType: "OFFICIAL",
            sourceUrl: article.sourceUrl,
            sourceName: article.sourceName,
            urlHash: article.urlHash,
            categoryId: category.id,
            isPublished: true,
          }
        });
      }
    });

    return { aggregated: articlesFound.length };
  }
);

// ── Job 6: article-ai-summarize ─────────────────────────────────────────────
// @ts-ignore
export const aiSummarizeArticles = inngest.createFunction(
  { id: "article-ai-summarize" },
  { cron: "0 12 * * *" }, // Run daily at noon
  // @ts-ignore
  async ({ step }) => {
    
    // Step 1: AI generates content
    const aiReport = await step.run("generate-ai-report", async () => {
      // In production, this would call Perplexity or OpenAI API to summarize top posts
      const citations = ["https://example.com/post1", "https://example.com/post2"];
      return {
        title: `AI Daily Insight: Trends in Natural Gas Extraction`,
        body: `<p>Today's top discussion centered around new fracturing methodologies...</p>`,
        excerpt: "A machine-generated summary of today's top technical discussions.",
        sourceUrls: JSON.stringify(citations),
        urlHash: "ai-summary-" + new Date().toISOString().split('T')[0]
      };
    });

    // Step 2: Save it
    await step.run("save-ai-report", async () => {
      let category = await prisma.category.findFirst({ where: { slug: "ai-research" } });
      if (!category) category = await prisma.category.findFirst();
      
      if (!category) return;

      await prisma.article.upsert({
        where: { urlHash: aiReport.urlHash },
        update: {},
        create: {
          title: aiReport.title,
          excerpt: aiReport.excerpt,
          body: aiReport.body,
          sourceType: "AI_SUMMARY",
          sourceName: "PetroHub AI",
          sourceUrls: aiReport.sourceUrls,
          urlHash: aiReport.urlHash,
          categoryId: category.id,
          isPublished: true,
        }
      });
    });

    return { summarized: true, hash: aiReport.urlHash };
  }
);
