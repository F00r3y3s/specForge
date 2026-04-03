"use server";

import { prisma } from "@/lib/db/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

export async function createCommentAction(prevState: unknown, formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) return { error: "Unauthorized" };

  const body = formData.get("body") as string;
  const postId = formData.get("postId") as string;
  const answerId = formData.get("answerId") as string;
  
  if (!body || (!postId && !answerId)) return { error: "Missing required fields" };

  // Rep gate: 50+ to comment globally
  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user) return { error: "User not found" };

  // We enforce >= 50 unless you are the author of the post/answer
  if (user.reputation < 50) {
     let isAuthor = false;
     if (postId) {
        const post = await prisma.post.findUnique({ where: { id: postId }});
        if (post?.authorId === user.id) isAuthor = true;
     } else if (answerId) {
        const answer = await prisma.answer.findUnique({ where: { id: answerId }});
        if (answer?.authorId === user.id) isAuthor = true;
     }

     if (!isAuthor) {
       return { error: "Reputation must be 50+ to comment on others' posts." };
     }
  }

  await prisma.comment.create({
    data: {
      body,
      authorId: session.user.id,
      postId: postId || null,
      answerId: answerId || null,
    }
  });

  let targetPostId = postId;
  if (!targetPostId && answerId) {
    const a = await prisma.answer.findUnique({ where: { id: answerId }});
    if (a) targetPostId = a.postId;
  }

  if (targetPostId) revalidatePath(`/posts/${targetPostId}`);
  return { success: true };
}
