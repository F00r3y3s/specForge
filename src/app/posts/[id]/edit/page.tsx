import { prisma } from "@/lib/db/prisma";
import EditPostForm from "./EditPostForm";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/api/auth/signin");
  }

  const post = await prisma.post.findUnique({
    where: { id },
    include: { tags: true }
  });

  if (!post) notFound();

  if (post.authorId !== session.user.id) {
    redirect(`/posts/${post.id}`);
  }

  const categories = await prisma.category.findMany();
  const tags = await prisma.tag.findMany({ orderBy: { name: 'asc' } });
  
  return (
    <div className="container max-w-4xl py-8 mx-auto w-full px-4">
      <h1 className="text-3xl font-bold mb-6">Edit Post</h1>
      <EditPostForm postId={post.id} initialData={post} categories={categories} tags={tags} />
    </div>
  );
}
