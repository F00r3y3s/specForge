import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/auth";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const admin = await prisma.user.findUnique({ where: { id: session.user.id } });
    if (admin?.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const { strikeId, action } = await req.json();

    if (action === "RESOLVE") {
      await prisma.contentStrike.update({
        where: { id: strikeId },
        data: { isActive: false, resolvedAt: new Date() }
      });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("Admin Strike Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
