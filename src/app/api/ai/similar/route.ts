/**
 * POST /api/ai/similar
 * Finds similar posts via embedding cosine similarity.
 * Used for duplicate detection during post creation (T7 preview).
 *
 * Body: { text: string }
 * Returns: top 5 similar posts
 */
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { embed } from "@/lib/ai/provider";
import { prisma } from "@/lib/db/prisma";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { text }: { text: string } = await request.json();
    if (!text || text.length < 20) {
      return NextResponse.json([]);
    }

    const embedding = await embed(text);
    const vectorStr = `[${embedding.join(",")}]`;

    type RawResult = { id: string; title: string; score: number };
    const results = await prisma.$queryRawUnsafe<RawResult[]>(`
      SELECT id, title, (1 - (embedding <=> $1::vector)) as score
      FROM "Post"
      WHERE embedding IS NOT NULL
        AND (1 - (embedding <=> $1::vector)) > 0.75
      ORDER BY embedding <=> $1::vector
      LIMIT 5
    `, vectorStr);

    return NextResponse.json(
      results.map((r) => ({
        id: r.id,
        title: r.title,
        score: Number(r.score).toFixed(3),
        url: `/posts/${r.id}`,
      }))
    );
  } catch (error: any) {
    console.error("/api/ai/similar error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
