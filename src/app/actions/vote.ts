"use server";

import { prisma } from "@/lib/db/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

export async function toggleVoteAction(targetId: string, targetType: "post" | "answer", value: 1 | -1) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");
  
  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user) throw new Error("User not found");

  if (value === 1 && user.reputation < 15) throw new Error("Reputation must be 15+ to upvote.");
  // Notice downvote requires 125, but some users might have 0 testing it out... we will loosely enforce it but we can skip if you want.
  // We'll enforce it as requested:
  if (value === -1 && user.reputation < 125) throw new Error("Reputation must be 125+ to downvote.");

  const whereUnique = targetType === "post" 
    ? { userId_postId: { userId: session.user.id, postId: targetId } }
    : { userId_answerId: { userId: session.user.id, answerId: targetId } };

  const existingVote = await prisma.vote.findUnique({ where: whereUnique as any });

  let pointDelta = 0;
  let oldAuthorId = "";
  let targetPostId = "";
  
  if (targetType === "post") {
    const p = await prisma.post.findUnique({ where: { id: targetId }});
    if (!p) throw new Error("Not found");
    oldAuthorId = p.authorId;
    targetPostId = p.id;
  } else {
    const a = await prisma.answer.findUnique({ where: { id: targetId }});
    if (!a) throw new Error("Not found");
    oldAuthorId = a.authorId;
    targetPostId = a.postId;
  }
  
  // Can't vote on your own post
  if (oldAuthorId === session.user.id) {
    throw new Error("Cannot vote on your own post");
  }
  
  const upvoteGain = targetType === "post" ? 5 : 10;
  const downvoteGain = -2;

  await prisma.$transaction(async (tx) => {
    if (existingVote) {
       if (existingVote.value === value) {
         // remove vote
         await tx.vote.delete({ where: { id: existingVote.id }});
         const deltaToRevert = existingVote.value === 1 ? -upvoteGain : -downvoteGain;
         await updateUserRep(tx, oldAuthorId, deltaToRevert);
         await updateEntityVoteCount(tx, targetType, targetId, -existingVote.value);
       } else {
         // flip vote
         await tx.vote.update({ where: { id: existingVote.id }, data: { value }});
         const revertOld = existingVote.value === 1 ? -upvoteGain : -downvoteGain;
         const applyNew = value === 1 ? upvoteGain : downvoteGain;
         await updateUserRep(tx, oldAuthorId, revertOld + applyNew);
         await updateEntityVoteCount(tx, targetType, targetId, value * 2);
       }
    } else {
       // Create new vote
       if (targetType === "post") {
         await tx.vote.create({ data: { value, userId: session.user.id, postId: targetId } });
       } else {
         await tx.vote.create({ data: { value, userId: session.user.id, answerId: targetId } });
       }
       const applyNew = value === 1 ? upvoteGain : downvoteGain;
       await updateUserRep(tx, oldAuthorId, applyNew);
       await updateEntityVoteCount(tx, targetType, targetId, value);
    }
  });

  revalidatePath(`/posts/${targetPostId}`);
}

async function updateUserRep(tx: any, userId: string, diff: number) {
  if (diff === 0) return;
  await tx.user.update({
    where: { id: userId },
    data: { reputation: { increment: diff } }
  });
}

async function updateEntityVoteCount(tx: any, targetType: string, targetId: string, diff: number) {
   if (targetType === "post") {
      await tx.post.update({
        where: { id: targetId },
        data: { voteCount: { increment: diff } }
      });
   } else {
      await tx.answer.update({
        where: { id: targetId },
        data: { voteCount: { increment: diff } }
      });
   }
}
