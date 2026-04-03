import { prisma } from "@/lib/db/prisma";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import DOMPurify from "isomorphic-dompurify";
import { auth } from "@/auth";
import { deletePostAction } from "@/app/actions/post";
import { Button } from "@/components/ui/button";
import { Edit, Trash } from "lucide-react";
import { AnswerSection } from "@/components/posts/AnswerSection";
import { VoteButton } from "@/components/posts/VoteButton";
import { CommentSection } from "@/components/posts/CommentSection";
import { AIEnrichmentPanel } from "@/components/posts/AIEnrichmentPanel";
import { FlagButton } from "@/components/posts/FlagButton";
import Link from "next/link";

export default async function PostDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  const session = await auth();
  const currentUserId = session?.user?.id;

  const post = await prisma.post.findUnique({
    where: { id },
    include: {
      author: true,
      category: true,
      tags: true,
      votes: currentUserId ? { where: { userId: currentUserId } } : false,
      comments: { 
        orderBy: { createdAt: 'asc' }, 
        include: { author: { select: { name: true } } } 
      },
      answers: {
        orderBy: [
          { isAccepted: 'desc' },
          { voteCount: 'desc' }
        ],
        include: {
          author: true,
          votes: currentUserId ? { where: { userId: currentUserId } } : false,
          comments: { 
            orderBy: { createdAt: 'asc' },
            include: { author: { select: { name: true } } } 
          }
        }
      },
      _count: { select: { answers: true } },
    }
  });

  if (!post) notFound();

  const isAuthor = currentUserId === post.authorId;

  // Fire and forget view update
  prisma.post.update({
    where: { id },
    data: { viewCount: { increment: 1 } },
  }).catch(() => {});

  return (
    <div className="container max-w-4xl py-8 mx-auto w-full px-4">
      <div className="mb-6 flex flex-wrap gap-2 items-center text-sm text-muted-foreground">
        <Link href={`/categories/${post.category.slug}`} className="hover:underline">
          {post.category.name}
        </Link>
        <span>•</span>
        <span>{new Date(post.createdAt).toLocaleDateString()}</span>
        <span>•</span>
        <span>{post.viewCount} views</span>
      </div>

      <div className="flex gap-6 mb-8 w-full mt-4">
        <div className="flex-shrink-0 pt-2">
           <VoteButton 
              targetId={post.id} 
              targetType="post" 
              initialCount={post.voteCount} 
              userVote={post.votes?.[0]?.value as 1 | -1 | undefined} 
           />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-col mb-4">
            <h1 className="text-3xl font-bold mb-4">{post.title}</h1>
            {post.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {post.tags.map(t => (
                  <Badge key={t.id} variant="outline" className="text-xs">
                    {t.name}
                  </Badge>
                ))}
              </div>
            )}
          </div>
          
          <div className="flex gap-4 items-center mb-8 border-b border-border pb-4 w-full justify-between">
            <div className="flex gap-4 items-center">
              <Link href={`/profile/${post.authorId}`}>
                <Avatar>
                   <AvatarImage src={post.author.image || ""} />
                   <AvatarFallback className="gradient-brand text-white">{post.author.name?.[0]?.toUpperCase()}</AvatarFallback>
                </Avatar>
              </Link>
              <div>
                <Link href={`/profile/${post.authorId}`} className="font-semibold hover:underline">
                  {post.author.name}
                </Link>
                <div className="text-xs text-muted-foreground flex items-center gap-2 mt-1">
                  <span>{post.author.role}</span>
                  <Badge variant="secondary" className="text-[10px] px-1 py-0 h-4">Rep: {post.author.reputation}</Badge>
                  <span className="text-muted-foreground ml-1">asked {new Date(post.createdAt).toLocaleDateString()}</span>
                </div>
                
                {session?.user && session.user.id !== post.authorId && (
                  <>
                    <span className="text-muted-foreground/30">•</span>
                    <FlagButton targetId={post.id} targetType="POST" />
                  </>
                )}
              </div>
            </div>
            
            {isAuthor && (
              <div className="flex items-center gap-2">
                <Link href={`/posts/${post.id}/edit`}>
                  <Button size="sm" variant="outline"><Edit className="w-4 h-4 mr-2" /> Edit</Button>
                </Link>
                <form action={deletePostAction.bind(null, post.id)}>
                  <Button size="sm" variant="destructive" type="submit"><Trash className="w-4 h-4 mr-2" /> Delete</Button>
                </form>
              </div>
            )}
          </div>

          <div 
            className="prose prose-sm sm:prose lg:prose-lg max-w-none dark:prose-invert mb-8 break-words"
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(post.body) }}
          />

          <CommentSection comments={post.comments} postId={post.id} />

          {post.aiEnrichment && (
            <AIEnrichmentPanel enrichment={post.aiEnrichment} />
          )}
        </div>
      </div>

      <AnswerSection 
        postId={post.id} 
        answers={post.answers} 
        isPostAuthor={isAuthor} 
        currentUserId={currentUserId} 
      />

      {post.type === "PROBLEM" && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "QAPage",
              "mainEntity": {
                "@type": "Question",
                "name": post.title,
                "text": post.body,
                "answerCount": post._count.answers,
                "upvoteCount": post.voteCount,
                "dateCreated": post.createdAt.toISOString(),
                "author": {
                  "@type": "Person",
                  "name": post.author.name || "Anonymous"
                }
              }
            })
          }}
        />
      )}
    </div>
  );
}
