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

  const { action, userId }: { action: "MAKE_ADMIN" | "MAKE_USER"; userId: string } = await request.json();

  if (userId === session.user.id) {
    return NextResponse.json({ error: "Cannot modify your own role" }, { status: 400 });
  }

  await prisma.user.update({
    where: { id: userId },
    data: { role: action === "MAKE_ADMIN" ? "ADMIN" : "USER" },
  });

  return NextResponse.json({ success: true });
}
