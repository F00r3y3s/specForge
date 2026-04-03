"use server";

import { prisma } from "@/lib/db/prisma";
import { auth } from "@/auth";
import DOMPurify from "isomorphic-dompurify";
import { revalidatePath } from "next/cache";
import { auditLog } from "@/lib/security/audit";

export async function proposeSolutionAction(prevState: unknown, formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) return { error: "Unauthorized" };

  const rawBody = formData.get("body") as string;
  const previewTextRaw = formData.get("previewText") as string;
  const problemId = formData.get("problemId") as string;
  const isFree = formData.get("isFree") === "true";
  const priceRaw = formData.get("price") as string;
  const price = priceRaw ? parseFloat(priceRaw) : null;
  const isAnonymous = formData.get("isAnonymous") === "true";

  if (!rawBody || !problemId) return { error: "Missing required fields" };

  // Validate 2FA requirement for paid solutions
  if (!isFree) {
    const user = await prisma.user.findUnique({ where: { id: session.user.id } });
    if (!user?.twoFactorEnabled) {
      return { error: "Two-Factor Authentication (2FA) is required to offer Paid Solutions on the marketplace." };
    }
    if (!price || price <= 0) {
      return { error: "Paid solutions must have a valid price." };
    }
  }

  const body = DOMPurify.sanitize(rawBody);
  const previewText = previewTextRaw ? DOMPurify.sanitize(previewTextRaw) : null;

  // Inline moderation check
  const { moderateContent } = await import("@/lib/ai/moderation");
  const { issueStrike } = await import("@/lib/security/strikes");

  const moderationResult = await moderateContent(`${previewText}\n${body}`, session.user.id, "SOLUTION");
  if (moderationResult.flagged) {
    await issueStrike(session.user.id, "SOLUTION", "PRE-PUBLISH-BLOCK", moderationResult.flagCategories);
    return { error: `Solution was blocked by our moderation system for: ${moderationResult.flagCategories.join(', ')}.` };
  }

  const solution = await prisma.solution.create({
    data: {
      body,
      previewText,
      problemId,
      authorId: session.user.id,
      isFree,
      price: isFree ? null : price,
      isAnonymous,
    }
  });

  await auditLog({
    action: "SOLUTION_PROPOSED",
    userId: session.user.id,
    targetType: "SOLUTION",
    targetId: solution.id,
    metadata: JSON.stringify({ isFree, price })
  });

  revalidatePath(`/posts/${problemId}`);
  return { success: true, solutionId: solution.id };
}

export async function updateSolutionStatusAction(solutionId: string, status: "PROPOSED" | "INQUIRING" | "AGREED" | "PAYMENT_PENDING" | "PAID") {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const solution = await prisma.solution.findUnique({
    where: { id: solutionId },
    include: { problem: true }
  });

  if (!solution) throw new Error("Solution not found");

  if (solution.problem.authorId !== session.user.id && solution.authorId !== session.user.id) {
    throw new Error("Unauthorized");
  }

  const updated = await prisma.solution.update({
    where: { id: solutionId },
    data: { status }
  });

  await auditLog({
    action: `SOLUTION_STATUS_CHANGED_${status}`,
    userId: session.user.id,
    targetType: "SOLUTION",
    targetId: solutionId,
  });

  revalidatePath(`/posts/${solution.problemId}`);
  return { success: true, status: updated.status };
}
