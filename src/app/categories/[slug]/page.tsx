import { prisma } from "@/lib/db/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export default async function CategoryDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  
  const category = await prisma.category.findUnique({
    where: { slug },
    include: {
      posts: {
        orderBy: { createdAt: "desc" },
        include: {
          author: true,
          _count: { select: { answers: true } }
        }
      }
    }
  });

  if (!category) notFound();

  return (
    <div className="container max-w-4xl py-8 mx-auto w-full px-4">
      <h1 className="text-4xl font-bold mb-2">{category.name}</h1>
      <p className="text-muted-foreground mb-8">{category.description}</p>
      
      <div className="space-y-4">
        {category.posts.length > 0 ? (
          category.posts.map((post: any) => (
            <div key={post.id} className="border border-border rounded-lg p-4 flex flex-col gap-2 hover:border-primary/50 transition-colors bg-card">
              <div className="flex justify-between items-start gap-4">
                <Link href={`/posts/${post.id}`} className="flex-1">
                  <h3 className="text-lg font-semibold hover:underline text-primary">{post.title}</h3>
                </Link>
              </div>
              <div className="flex items-center flex-wrap gap-4 text-xs text-muted-foreground mt-2">
                <span className="flex items-center gap-1">
                  <Badge variant={post.type === "PROBLEM" ? "default" : "secondary"} className="text-[10px] px-1 py-0 h-4">{post.type}</Badge>
                </span>
                <span>{post.viewCount} views</span>
                <span>{post._count.answers} answers</span>
                <span>•</span>
                <Link href={`/profile/${post.authorId}`} className="hover:underline">{post.author.name}</Link>
                <span>{new Date(post.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          ))
        ) : (
           <p className="text-muted-foreground">No posts yet in this category.</p>
        )}
      </div>
    </div>
  );
}
