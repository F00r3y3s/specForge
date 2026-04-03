"use server";

import { prisma } from "@/lib/db/prisma";
import { auth } from "@/auth";
import DOMPurify from "isomorphic-dompurify";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { inngest } from "@/lib/inngest/client";

export async function createPostAction(prevState: unknown, formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "You must be logged in to post." };
  }

  const title = formData.get("title") as string;
  const rawBody = formData.get("body") as string;
  const type = formData.get("type") as "PROBLEM" | "SOLUTION";
  const categoryId = formData.get("categoryId") as string;
  const tagsData = formData.get("tags") as string;
  let tagIds: string[] = [];
  if (tagsData) {
    try { tagIds = JSON.parse(tagsData); } catch (e) {}
  }

  if (!title || !rawBody || !categoryId || !type) {
    return { error: "Missing required fields." };
  }

  const body = DOMPurify.sanitize(rawBody);

  const post = await prisma.post.create({
    data: {
      title,
      body,
      type,
      authorId: session.user.id,
      categoryId,
      tags: {
        connect: tagIds.map(id => ({ id })),
      },
    },
  });

  await inngest.send({ name: "post.created", data: { postId: post.id } });

  revalidatePath("/");
  revalidatePath(`/categories`);
  redirect(`/posts/${post.id}`);
}

export async function deletePostAction(postId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const post = await prisma.post.findUnique({ where: { id: postId } });
  if (!post || post.authorId !== session.user.id) throw new Error("Unauthorized");

  await prisma.post.delete({ where: { id: postId } });

  revalidatePath("/");
  revalidatePath(`/categories`);
  redirect("/");
}

export async function updatePostAction(postId: string, prevState: unknown, formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) return { error: "Unauthorized" };

  const post = await prisma.post.findUnique({ where: { id: postId } });
  if (!post || post.authorId !== session.user.id) return { error: "Unauthorized" };

  const title = formData.get("title") as string;
  const rawBody = formData.get("body") as string;
  const type = formData.get("type") as "PROBLEM" | "SOLUTION";
  const categoryId = formData.get("categoryId") as string;
  const tagsData = formData.get("tags") as string;

  if (!title || !rawBody || !categoryId || !type) {
    return { error: "Missing required fields." };
  }

  const body = DOMPurify.sanitize(rawBody);

  let tagIds: string[] = [];
  if (tagsData) {
    try { tagIds = JSON.parse(tagsData); } catch (e) {}
  }

  await prisma.post.update({
    where: { id: postId },
    data: {
      title,
      body,
      type,
      categoryId,
      tags: {
        set: [], // Clear existing relations
        connect: tagIds.map(id => ({ id })),
      },
    },
  });

  await inngest.send({ name: "post.created", data: { postId } });

  revalidatePath("/");
  revalidatePath(`/posts/${postId}`);
  redirect(`/posts/${postId}`);
}
