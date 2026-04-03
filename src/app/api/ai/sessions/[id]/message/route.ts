/**
 * POST /api/ai/sessions/[id]/message
 * Persist an assistant message after streaming completes.
 */
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db/prisma";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const { role, content, citationIds }: { role: string; content: string; citationIds?: string[] } =
    await request.json();

  const chatSession = await prisma.chatSession.findUnique({ where: { id } });
  if (!chatSession || chatSession.userId !== session.user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const msg = await prisma.chatMessage.create({
    data: {
      role: role as any,
      content,
      sessionId: id,
      ...(citationIds?.length
        ? { citations: { connect: citationIds.map((cid) => ({ id: cid })) } }
        : {}),
    },
  });

  // Touch session updatedAt
  await prisma.chatSession.update({ where: { id }, data: { updatedAt: new Date() } });

  return NextResponse.json(msg, { status: 201 });
}
