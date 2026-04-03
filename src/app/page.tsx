import { prisma } from "@/lib/db/prisma";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export default async function Home() {
  const posts = await prisma.post.findMany({
    orderBy: { createdAt: "desc" },
    take: 20,
    include: {
      author: true,
      category: true,
      _count: { select: { answers: true } }
    }
  });

  return (
    <div className="container max-w-6xl py-8 mx-auto w-full px-4 flex flex-col lg:flex-row gap-8">
      <div className="flex-1 space-y-6">
        <div className="flex justify-between items-center mb-6 border-b border-border pb-4">
          <h1 className="text-3xl font-bold tracking-tight">Latest Feed</h1>
        </div>

        <div className="space-y-4">
          {posts.length > 0 ? (
            posts.map((post: any) => (
              <div key={post.id} className="border border-border rounded-lg p-5 flex flex-col gap-2 hover:border-primary/50 transition-colors bg-card shadow-sm">
                <div className="flex justify-between items-start gap-4 mb-2">
                   <Link href={`/posts/${post.id}`} className="flex-1">
                    <h3 className="text-xl font-semibold hover:underline text-primary leading-tight">{post.title}</h3>
                  </Link>
                </div>
                
                <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground mt-auto">
                  <Badge variant={post.type === "PROBLEM" ? "default" : "secondary"} className="text-[10px] px-1.5 py-0 h-4">
                    {post.type}
                  </Badge>
                  <Link href={`/categories/${post.category.slug}`} className="hover:text-foreground transition-colors border border-border px-2 py-0.5 rounded-full">
                    {post.category.name}
                  </Link>
                  <span className="flex gap-1 ml-2">
                    <span className="font-medium text-foreground">{post.voteCount}</span> votes
                  </span>
                  <span className="flex gap-1">
                    <span className="font-medium text-foreground">{post._count.answers}</span> answers
                  </span>
                  <span className="flex gap-1">
                    <span className="font-medium text-foreground">{post.viewCount}</span> views
                  </span>
                  <span className="ml-auto hidden sm:flex items-center gap-1">
                     asked by <Link href={`/profile/${post.authorId}`} className="hover:underline font-medium text-foreground mx-1">{post.author.name}</Link> {new Date(post.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))
          ) : (
             <div className="py-12 text-center text-muted-foreground border border-dashed rounded-lg">
                <p>No posts found. Be the first to ask!</p>
             </div>
          )}
        </div>
      </div>
      
      {/* Sidebar right */}
      <div className="w-full lg:w-80 space-y-6">
         <div className="bg-muted/30 rounded-xl p-6 border border-border">
            <h3 className="font-bold text-lg mb-2 text-foreground">The PetroHub Community</h3>
            <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
              Share knowledge, solve problems, and connect with other upstream, midstream, downstream, and HSE professionals globally.
            </p>
            <Link href="/posts/new">
               <button className="w-full bg-primary text-primary-foreground font-medium text-sm px-4 py-2 rounded-md hover:opacity-90 transition-opacity">
                  Create a Post
               </button>
            </Link>
         </div>
      </div>
    </div>
  );
}
