/**
 * POST /api/flags
 * Flags a post or answer for moderation.
 */
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db/prisma";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { targetId, targetType, reason }: { targetId: string; targetType: "POST" | "ANSWER"; reason: string } = await request.json();

  if (!targetId || !targetType || !reason) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const existing = await prisma.flag.findFirst({
    where: { userId: session.user.id, targetId, targetType }
  });

  if (existing) {
    return NextResponse.json({ error: "You already flagged this item" }, { status: 400 });
  }

  await prisma.flag.create({
    data: {
      userId: session.user.id,
      targetId,
      targetType,
      reason
    }
  });

  return NextResponse.json({ success: true });
}
