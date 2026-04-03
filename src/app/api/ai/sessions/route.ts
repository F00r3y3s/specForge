/**
 * POST /api/ai/sessions — create or list chat sessions
 * GET  /api/ai/sessions — list user's sessions
 */
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const sessions = await prisma.chatSession.findMany({
    where: { userId: session.user.id },
    orderBy: { updatedAt: "desc" },
    take: 20,
    select: {
      id: true,
      title: true,
      createdAt: true,
      updatedAt: true,
      _count: { select: { messages: true } },
    },
  });

  return NextResponse.json(sessions);
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { title } = await request.json().catch(() => ({ title: undefined }));

  const chatSession = await prisma.chatSession.create({
    data: {
      userId: session.user.id,
      title: title || "New conversation",
    },
  });

  return NextResponse.json(chatSession, { status: 201 });
}
