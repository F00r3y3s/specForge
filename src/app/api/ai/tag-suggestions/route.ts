/**
 * POST /api/ai/tag-suggestions
 * Returns AI-suggested tag names based on post content.
 */
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { ai } from "@/lib/ai/provider";
import { prisma } from "@/lib/db/prisma";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ suggested: [] });

  const { text }: { text: string } = await request.json();
  if (!text || text.length < 30) return NextResponse.json({ suggested: [] });

  try {
    const allTags = await prisma.tag.findMany({ select: { name: true } });
    const tagList = allTags.map((t) => t.name).join(", ");

    const prompt = `You are a tagging assistant for a petroleum engineering Q&A platform.

Available tags: ${tagList}

Analyze this post and suggest the most relevant tags (maximum 5):
---
${text.slice(0, 1000)}
---

Respond with ONLY a JSON array of tag names from the available list. Example: ["drilling", "wellbore", "completion"]
Only include tags that genuinely apply. Return [] if none fit.`;

    const result = await ai.complete(
      [{ role: "user", content: prompt }],
      { temperature: 0.2, maxTokens: 100 }
    );

    const match = result.match(/\[[\s\S]*?\]/);
    const suggested: string[] = match ? JSON.parse(match[0]) : [];

    return NextResponse.json({ suggested: suggested.slice(0, 5) });
  } catch (e) {
    return NextResponse.json({ suggested: [] });
  }
}
