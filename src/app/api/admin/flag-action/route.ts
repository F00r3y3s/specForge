import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db/prisma";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const admin = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  });

  if (admin?.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { action, targetId, targetType }: { action: "delete" | "dismiss"; targetId: string; targetType: "POST" | "ANSWER" } = await request.json();

  if (action === "delete") {
    // Delete the content
    if (targetType === "POST") {
      await prisma.post.delete({ where: { id: targetId } });
    } else {
      await prisma.answer.delete({ where: { id: targetId } });
    }
  }

  // Dismiss all flags pointing to this item
  await prisma.flag.updateMany({
    where: { targetId },
    data: { resolved: true },
  });

  return NextResponse.json({ success: true });
}
