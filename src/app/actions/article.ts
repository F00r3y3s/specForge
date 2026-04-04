"use server";

import { prisma } from "@/lib/db/prisma";
import { auth } from "@/auth";
import DOMPurify from "isomorphic-dompurify";
import { revalidatePath } from "next/cache";
import { auditLog } from "@/lib/security/audit";

export async function createCommunityArticleAction(prevState: unknown, formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) return { error: "Unauthorized" };

  const titleRaw = formData.get("title") as string;
  const rawBody = formData.get("body") as string;
  const categoryId = formData.get("categoryId") as string;
  const excerptRaw = formData.get("excerpt") as string;

  if (!titleRaw || !rawBody || !categoryId) {
    return { error: "Missing required fields" };
  }

  // Sanitize
  const title = titleRaw.trim();
  const body = DOMPurify.sanitize(rawBody);
  const excerpt = excerptRaw ? DOMPurify.sanitize(excerptRaw.trim()) : null;

  // Inline moderation check
  const { moderateContent } = await import("@/lib/ai/moderation");
  const { issueStrike } = await import("@/lib/security/strikes");

  const moderationResult = await moderateContent(`${title}\n${excerpt}\n${body}`, session.user.id, "ARTICLE");
  
  if (moderationResult.flagged) {
    await issueStrike(session.user.id, "ARTICLE", "PRE-PUBLISH-BLOCK", moderationResult.flagCategories);
    return { error: `Article was blocked by our moderation system for: ${moderationResult.flagCategories.join(', ')}.` };
  }

  try {
    const article = await prisma.article.create({
      data: {
        title,
        body,
        excerpt,
        categoryId,
        authorId: session.user.id,
        sourceType: "COMMUNITY",
        isPublished: true, // Auto-publish for now
      }
    });

    await auditLog({
      action: "COMMUNITY_ARTICLE_CREATED",
      userId: session.user.id,
      targetType: "ARTICLE",
      targetId: article.id,
    });

    revalidatePath("/articles");
    return { success: true, articleId: article.id };
  } catch (error: any) {
    console.error("Article creation error:", error);
    return { error: "Failed to post article. Please try again." };
  }
}
