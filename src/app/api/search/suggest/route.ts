import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";
  if (!q) return NextResponse.json([]);

  // Top 5 matching titles
  const results = await prisma.post.findMany({
    where: {
      title: { contains: q, mode: "insensitive" }
    },
    select: { id: true, title: true, type: true },
    take: 5,
    orderBy: { voteCount: 'desc' },
  });

  return NextResponse.json(results);
}
