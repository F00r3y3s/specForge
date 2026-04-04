import { prisma } from "@/lib/db/prisma";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const metadata = { title: "Articles Hub | PetroHub" };

export default async function ArticlesHubPage() {
  const articles = await prisma.article.findMany({
    where: { isPublished: true },
    include: {
      category: true,
      author: { select: { name: true, reputation: true } }
    },
    orderBy: { createdAt: "desc" }
  });

  const news = articles.filter(a => a.sourceType === "OFFICIAL");
  const aiResearch = articles.filter(a => a.sourceType === "AI_SUMMARY");
  const community = articles.filter(a => a.sourceType === "COMMUNITY");

  const renderArticleList = (list: typeof articles) => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
      {list.length === 0 && <p className="col-span-full text-muted-foreground">No articles in this section yet.</p>}
      {list.map(article => (
        <Card key={article.id} className="flex flex-col">
          <CardHeader>
            <div className="flex justify-between items-start mb-2 gap-2">
              <Badge variant="outline">{article.category.name}</Badge>
              {article.sourceType === "AI_SUMMARY" && <Badge className="bg-purple-500/10 text-purple-600 hover:bg-purple-500/20">🤖 AI Summarized</Badge>}
            </div>
            <CardTitle className="line-clamp-2 hover:underline">
              <Link href={`/articles/${article.id}`}>{article.title}</Link>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1">
            <p className="text-sm text-muted-foreground line-clamp-3">
              {article.excerpt || article.body.replace(/<[^>]*>?/gm, '')}
            </p>
          </CardContent>
          <CardFooter className="flex justify-between items-center text-xs text-muted-foreground border-t pt-4">
            <div>
              {article.authorId ? `By ${article.author?.name}` : (article.sourceName || "External Source")}
            </div>
            <div>{new Date(article.createdAt).toLocaleDateString()}</div>
          </CardFooter>
        </Card>
      ))}
    </div>
  );

  return (
    <div className="container max-w-6xl py-12 mx-auto px-4">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-4xl font-bold mb-2">Knowledge Articles</h1>
          <p className="text-muted-foreground text-lg">Industry news, automated research, and community blogs.</p>
        </div>
        <Link href="/articles/new">
          <Button>Write Community Blog</Button>
        </Link>
      </div>

      <Tabs defaultValue="community" className="w-full">
        <TabsList className="w-full justify-start border-b rounded-none h-12 bg-transparent p-0">
          <TabsTrigger value="community" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-12">Community Blogs</TabsTrigger>
          <TabsTrigger value="news" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-12">Industry News</TabsTrigger>
          <TabsTrigger value="ai" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-12 flex items-center gap-2">
            AI Research Hub
          </TabsTrigger>
        </TabsList>
        <TabsContent value="community">{renderArticleList(community)}</TabsContent>
        <TabsContent value="news">{renderArticleList(news)}</TabsContent>
        <TabsContent value="ai">{renderArticleList(aiResearch)}</TabsContent>
      </Tabs>
    </div>
  );
}
