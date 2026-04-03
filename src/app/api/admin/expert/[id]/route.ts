import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db/prisma";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  });

  if (admin?.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const { action, userId }: { action: "approve" | "reject"; userId: string } = await request.json();

  if (action === "approve") {
    // We update the App to APPROVED, update User to EXPERT, and create a system notification
    await prisma.$transaction([
      prisma.expertApplication.update({
        where: { id },
        data: { status: "APPROVED", reviewedById: session.user.id },
      }),
      prisma.user.update({
        where: { id: userId },
        data: { role: "EXPERT" },
      }),
      prisma.notification.create({
        data: {
          userId,
          type: "SYSTEM",
          message: "Congratulations! Your application for Expert Verification has been approved. Your answers will now display the Verified Expert badge in your authorized categories.",
        }
      })
    ]);
  } else {
    await prisma.$transaction([
      prisma.expertApplication.update({
        where: { id },
        data: { status: "REJECTED", reviewedById: session.user.id },
      }),
      prisma.notification.create({
        data: {
          userId,
          type: "SYSTEM",
          message: "Your application for Expert Verification was reviewed, but unfortunately it was not approved at this time.",
        }
      })
    ]);
  }

  return NextResponse.json({ success: true });
}
