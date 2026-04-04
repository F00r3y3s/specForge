import { prisma } from "@/lib/db/prisma";
import { embed } from "@/lib/ai/provider";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import DOMPurify from "isomorphic-dompurify";
import { Search, TrendingUp, ChevronLeft, ChevronRight } from "lucide-react";

const PAGE_SIZE = 15;

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; tag?: string; sort?: string; page?: string }>;
}) {
  const { q, category, tag, sort, page: pageStr } = await searchParams;
  const page = Math.max(1, parseInt(pageStr || "1", 10));

  // ── Empty state: show trending/recent posts ──────────────────────────────
  if (!q) {
    const trending = await prisma.post.findMany({
      orderBy: { voteCount: "desc" },
      take: 10,
      include: { author: true, category: true, tags: true, _count: { select: { answers: true } } },
    });
    return (
      <div className="container mx-auto py-12 px-4 max-w-5xl">
        <div className="text-center mb-10">
          <Search className="w-14 h-14 mx-auto mb-3 text-primary/40" />
          <h1 className="text-3xl font-bold mb-2">Search PetroHub</h1>
          <p className="text-muted-foreground">Type a question or keyword in the search bar above.</p>
        </div>

        <div className="flex items-center gap-2 mb-6">
          <TrendingUp className="w-5 h-5 text-primary" />
          <h2 className="text-xl font-bold">Trending Posts</h2>
        </div>
        <div className="space-y-4">
          {trending.map(post => (
            <div key={post.id} className="p-4 border rounded-lg hover:shadow-md transition-shadow bg-card">
              <div className="mb-1 text-xs text-muted-foreground flex items-center gap-2">
                <span>{post.voteCount} votes</span>
                <span>·</span>
                <span className={post.status === "ANSWERED" ? "text-green-500 font-semibold" : ""}>{post._count.answers} answers</span>
                <Badge variant="secondary" className="ml-auto">{post.category.name}</Badge>
              </div>
              <Link href={`/posts/${post.id}`}>
                <h3 className="text-lg font-semibold text-blue-600 dark:text-blue-400 hover:underline">{post.title}</h3>
              </Link>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ── Hybrid Search ─────────────────────────────────────────────────────────
  let postIds: string[] = [];

  try {
    const queryEmbedding = await embed(q);
    const vectorStr = `[${queryEmbedding.join(",")}]`;

    type RawResult = { id: string; score: number };
    const rawResults = await prisma.$queryRawUnsafe<RawResult[]>(`
      WITH fts AS (
         SELECT id, ts_rank(to_tsvector('english', title || ' ' || SUBSTRING(body FROM 1 FOR 1000)), plainto_tsquery('english', $1)) as rank
         FROM "Post"
         WHERE to_tsvector('english', title || ' ' || SUBSTRING(body FROM 1 FOR 1000)) @@ plainto_tsquery('english', $1)
      ),
      sem AS (
         SELECT id, (1 - (embedding <=> $2::vector)) as similarity
         FROM "Post"
         WHERE embedding IS NOT NULL
      )
      SELECT 
         COALESCE(fts.id, sem.id) as id,
         (COALESCE(fts.rank, 0) * 0.5 + COALESCE(sem.similarity, 0) * 1.5) as score
      FROM fts
      FULL OUTER JOIN sem ON fts.id = sem.id
      WHERE (COALESCE(fts.rank, 0) > 0.01 OR COALESCE(sem.similarity, 0) > 0.4)
      ORDER BY score DESC
      LIMIT 200;
    `, q, vectorStr);

    postIds = rawResults.map(r => r.id);
  } catch (e: any) {
    console.warn("Hybrid search fallback to LIKE:", e.message);
  }

  // ── Build Prisma where clause ─────────────────────────────────────────────
  let whereClause: any = {};
  if (postIds.length > 0) {
    whereClause.id = { in: postIds };
  } else {
    whereClause.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { body: { contains: q, mode: "insensitive" } },
    ];
  }
  if (category) whereClause.categoryId = category;
  if (tag) whereClause.tags = { some: { id: tag } };
  if (sort === "unanswered") whereClause.status = "OPEN";

  // ── Sort ─────────────────────────────────────────────────────────────────
  let orderBy: any = undefined;
  if (sort === "newest") orderBy = { createdAt: "desc" };
  else if (sort === "most_voted") orderBy = { voteCount: "desc" };
  else if (sort === "unanswered") orderBy = { createdAt: "desc" };

  // ── Total count for pagination ────────────────────────────────────────────
  const total = await prisma.post.count({ where: whereClause });
  const totalPages = Math.ceil(total / PAGE_SIZE);

  let posts = await prisma.post.findMany({
    where: whereClause,
    include: {
      author: true,
      category: true,
      tags: true,
      _count: { select: { answers: true } },
    },
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    orderBy: orderBy ?? undefined,
  });

  // Re-rank by relevance if default sort and we have semantic ids
  if (!sort && postIds.length > 0) {
    posts.sort((a, b) => postIds.indexOf(a.id) - postIds.indexOf(b.id));
  }

  const allCategories = await prisma.category.findMany({ orderBy: { name: "asc" } });

  const buildUrl = (overrides: Record<string, string | undefined>) => {
    const params = new URLSearchParams({
      q: q ?? "",
      ...(category && { category }),
      ...(sort && { sort }),
      ...(page > 1 && { page: String(page) }),
      ...overrides,
    });
    // Remove undefined/empty
    Array.from(params.keys()).forEach(k => { if (!params.get(k)) params.delete(k); });
    return `/search?${params.toString()}`;
  };

  return (
    <div className="container max-w-6xl py-8 mx-auto w-full px-4 flex flex-col md:flex-row gap-8">
      {/* Sidebar Filters */}
      <aside className="w-full md:w-56 flex-shrink-0 space-y-8">
        <div>
          <h3 className="font-semibold mb-3 text-sm uppercase tracking-wider text-muted-foreground">Sort By</h3>
          <div className="flex flex-col gap-1.5">
            {[
              { value: undefined, label: "Relevance" },
              { value: "newest", label: "Newest" },
              { value: "most_voted", label: "Most Voted" },
              { value: "unanswered", label: "Unanswered" },
            ].map(({ value, label }) => (
              <Link
                key={label}
                href={buildUrl({ sort: value, page: "1" })}
                className={`text-sm px-3 py-1.5 rounded-md transition-colors ${
                  (sort ?? undefined) === value
                    ? "bg-primary/10 text-primary font-semibold"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
              >
                {label}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-semibold mb-3 text-sm uppercase tracking-wider text-muted-foreground">Category</h3>
          <div className="flex flex-col gap-1.5">
            <Link href={buildUrl({ category: undefined, page: "1" })} className={`text-sm px-3 py-1.5 rounded-md transition-colors ${!category ? "bg-primary/10 text-primary font-semibold" : "text-muted-foreground hover:text-foreground hover:bg-muted"}`}>
              All
            </Link>
            {allCategories.map(c => (
              <Link
                key={c.id}
                href={buildUrl({ category: c.id, page: "1" })}
                className={`text-sm px-3 py-1.5 rounded-md transition-colors ${category === c.id ? "bg-primary/10 text-primary font-semibold" : "text-muted-foreground hover:text-foreground hover:bg-muted"}`}
              >
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      </aside>

      {/* Results */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">
            "{q}"
            <span className="text-muted-foreground text-base font-normal ml-2">{total} result{total !== 1 ? "s" : ""}</span>
          </h1>
        </div>

        {posts.length === 0 ? (
          <div className="text-center py-16 space-y-6">
            <Search className="w-14 h-14 mx-auto opacity-20" />
            <div>
              <p className="text-2xl font-bold mb-2">No community results for "{q}"</p>
              <p className="text-muted-foreground text-sm max-w-md mx-auto">
                This might be an unsolved problem in the industry. Be the first to surface it — the PetroHub community and AI are ready to help.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 justify-center items-center pt-2">
              <Link href={`/posts/new?title=${encodeURIComponent(q)}&type=PROBLEM`}>
                <Button size="lg" className="gap-2">
                  🔧 Post this as a Problem
                </Button>
              </Link>
              <Link href={`/posts/new?title=${encodeURIComponent(q)}&type=QUESTION`}>
                <Button size="lg" variant="outline" className="gap-2">
                  ❓ Post as a Question
                </Button>
              </Link>
            </div>
            <p className="text-xs text-muted-foreground">
              Or try{" "}
              <Link href={`/chat`} className="text-primary hover:underline font-medium">
                asking PetroBot AI
              </Link>{" "}
              directly.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map(post => (
              <div key={post.id} className="p-4 border rounded-lg hover:shadow-md transition-shadow bg-card">
                <div className="mb-2 text-xs text-muted-foreground flex items-center gap-3 flex-wrap">
                  <span className={`font-semibold ${post.status === "ANSWERED" ? "text-green-500" : ""}`}>
                    {post._count.answers} answers
                  </span>
                  <span>{post.voteCount} votes</span>
                  <span>{post.viewCount} views</span>
                  {post.status === "ANSWERED" && (
                    <Badge className="bg-green-500/10 text-green-600 border-green-500/30 text-[10px]">Answered</Badge>
                  )}
                </div>
                <Link href={`/posts/${post.id}`}>
                  <h3 className="text-lg font-bold text-blue-600 dark:text-blue-400 hover:underline mb-2 leading-snug">
                    {post.title}
                  </h3>
                </Link>
                <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                  {DOMPurify.sanitize(post.body || "", { ALLOWED_TAGS: [] }).slice(0, 200)}
                </p>
                <div className="flex flex-wrap gap-2 items-center text-xs">
                  <Badge variant="secondary">{post.category.name}</Badge>
                  {post.tags.map(t => (
                    <Badge key={t.id} variant="outline">{t.name}</Badge>
                  ))}
                  <span className="ml-auto text-muted-foreground">
                    by <Link href={`/profile/${post.authorId}`} className="text-primary hover:underline">{post.author.name}</Link>
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-10">
            <Link href={buildUrl({ page: String(page - 1) })} aria-disabled={page <= 1}>
              <Button variant="outline" size="sm" disabled={page <= 1} className="gap-1">
                <ChevronLeft className="h-4 w-4" /> Prev
              </Button>
            </Link>
            <span className="text-sm text-muted-foreground">
              Page {page} of {totalPages}
            </span>
            <Link href={buildUrl({ page: String(page + 1) })} aria-disabled={page >= totalPages}>
              <Button variant="outline" size="sm" disabled={page >= totalPages} className="gap-1">
                Next <ChevronRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
