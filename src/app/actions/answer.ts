"use server";

import { prisma } from "@/lib/db/prisma";
import { auth } from "@/auth";
import DOMPurify from "isomorphic-dompurify";
import { revalidatePath } from "next/cache";

export async function createAnswerAction(prevState: unknown, formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) return { error: "Unauthorized" };

  const rawBody = formData.get("body") as string;
  const postId = formData.get("postId") as string;
  if (!rawBody || !postId) return { error: "Missing required fields" };

  const body = DOMPurify.sanitize(rawBody);

  // Synchronous Moderation
  const { moderateContent } = await import('@/lib/ai/moderation');
  const { issueStrike } = await import('@/lib/security/strikes');

  const moderationResult = await moderateContent(body, session.user.id, "ANSWER");
  if (moderationResult.flagged) {
    await issueStrike(session.user.id, "ANSWER", "PRE-PUBLISH-BLOCK", moderationResult.flagCategories);
    return { error: `Answer was blocked by our moderation system for: ${moderationResult.flagCategories.join(', ')}.` };
  }

  await prisma.answer.create({
    data: {
      body,
      postId,
      authorId: session.user.id,
    }
  });

  revalidatePath(`/posts/${postId}`);
  return { success: true };
}

export async function acceptAnswerAction(answerId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const answer = await prisma.answer.findUnique({
    where: { id: answerId },
    include: { post: true }
  });

  if (!answer) throw new Error("Answer not found");
  if (answer.post.authorId !== session.user.id) throw new Error("Only the author can accept");

  await prisma.$transaction([
    prisma.answer.updateMany({
      where: { postId: answer.postId },
      data: { isAccepted: false }
    }),
    prisma.answer.update({
      where: { id: answerId },
      data: { isAccepted: true }
    }),
    prisma.post.update({
      where: { id: answer.postId },
      data: { status: "ANSWERED", acceptedAnswerId: answerId }
    }),
    prisma.user.update({
      where: { id: answer.authorId },
      data: { reputation: { increment: 15 } }
    })
  ]);

  revalidatePath(`/posts/${answer.postId}`);
}

export async function deleteAnswerAction(answerId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const answer = await prisma.answer.findUnique({ where: { id: answerId } });
  if (!answer || answer.authorId !== session.user.id) throw new Error("Unauthorized");

  await prisma.answer.delete({ where: { id: answerId } });
  revalidatePath(`/posts/${answer.postId}`);
}

export async function updateAnswerAction(answerId: string, prevState: unknown, formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) return { error: "Unauthorized" };

  const rawBody = formData.get("body") as string;
  if (!rawBody) return { error: "Missing required fields" };

  const answer = await prisma.answer.findUnique({ where: { id: answerId } });
  if (!answer || answer.authorId !== session.user.id) return { error: "Unauthorized" };

  const body = DOMPurify.sanitize(rawBody);

  // Synchronous Moderation
  const { moderateContent } = await import('@/lib/ai/moderation');
  const { issueStrike } = await import('@/lib/security/strikes');

  const moderationResult = await moderateContent(body, session.user.id, "ANSWER");
  if (moderationResult.flagged) {
    await issueStrike(session.user.id, "ANSWER", answerId, moderationResult.flagCategories);
    return { error: `Answer update was blocked by our moderation system for: ${moderationResult.flagCategories.join(', ')}.` };
  }

  await prisma.answer.update({
    where: { id: answerId },
    data: { body }
  });

  revalidatePath(`/posts/${answer.postId}`);
  return { success: true };
}
