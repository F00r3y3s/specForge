import { prisma } from "@/lib/db/prisma";
import { notFound } from "next/navigation";
import DOMPurify from "isomorphic-dompurify";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default async function ArticleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const article = await prisma.article.findUnique({
    where: { id },
    include: {
      category: true,
      author: true
    }
  });

  if (!article || !article.isPublished) notFound();

  // Async increment view
  prisma.article.update({ where: { id }, data: { viewCount: { increment: 1 } } }).catch(() => {});

  let citations: string[] = [];
  if (article.sourceUrls) {
    try { citations = JSON.parse(article.sourceUrls); } catch (e) {}
  }

  return (
    <div className="container max-w-4xl py-12 mx-auto px-4">
      <Link href="/articles">
        <Button variant="ghost" className="mb-6 -ml-4">&larr; Back to Articles</Button>
      </Link>

      <div className="flex flex-col gap-4 mb-8 border-b pb-8">
        <div className="flex items-center gap-3">
          <Badge variant="outline">{article.category.name}</Badge>
          {article.sourceType === "AI_SUMMARY" && (
            <Badge className="bg-purple-500/10 text-purple-600">🤖 AI Summarized Research</Badge>
          )}
          {article.sourceType === "OFFICIAL" && (
            <Badge variant="secondary">Global News Aggregator</Badge>
          )}
        </div>
        
        <h1 className="text-4xl font-extrabold leading-tight">{article.title}</h1>
        
        <div className="flex items-center justify-between text-muted-foreground mt-4 text-sm">
          <div className="flex items-center gap-2">
            {article.sourceType === "COMMUNITY" && article.author ? (
              <span className="font-semibold text-foreground">By {article.author.name}</span>
            ) : (
              <span className="font-semibold text-foreground">Source: {article.sourceName || "System Agent"}</span>
            )}
            <span>•</span>
            <span>{new Date(article.createdAt).toLocaleDateString()}</span>
          </div>
          <div>{article.viewCount} views</div>
        </div>
      </div>

      <div 
        className="prose prose-sm sm:prose lg:prose-lg max-w-none dark:prose-invert break-words mb-12"
        dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(article.body) }}
      />

      {citations.length > 0 && (
        <div className="bg-muted/30 p-6 rounded-lg border">
          <h3 className="font-bold mb-4">Sources & Citations:</h3>
          <ul className="list-disc pl-5 space-y-2 text-sm text-primary">
            {citations.map((url, i) => (
              <li key={i}>
                <a href={url} target="_blank" rel="noreferrer" className="hover:underline break-all">{url}</a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
