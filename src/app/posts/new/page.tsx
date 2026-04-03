import { prisma } from "@/lib/db/prisma";
import PostForm from "./PostForm";

export default async function NewPostPage() {
  const categories = await prisma.category.findMany();
  const tags = await prisma.tag.findMany({ orderBy: { name: 'asc' } });
  
  return (
    <div className="container max-w-4xl py-8 mx-auto w-full px-4">
      <h1 className="text-3xl font-bold mb-6">Ask a Question or Share a Solution</h1>
      <PostForm categories={categories} tags={tags} />
    </div>
  );
}
