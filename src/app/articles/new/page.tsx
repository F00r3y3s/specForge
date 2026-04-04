import { prisma } from "@/lib/db/prisma";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { ArticleForm } from "./ArticleForm";

export const metadata = { title: "Write Article | PetroHub" };

export default async function NewArticlePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" }
  });

  return (
    <div className="container max-w-4xl py-12 mx-auto px-4">
      <h1 className="text-3xl font-bold mb-8">Write a Community Blog</h1>
      <ArticleForm categories={categories} />
    </div>
  );
}
