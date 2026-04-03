/**
 * POST /api/expert-applications
 * Creates a new expert application for the current user.
 */
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db/prisma";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { credentials, evidence, categoryIds }: { credentials: string; evidence: string; categoryIds: string[] } = await request.json();

  if (!credentials || !evidence || !categoryIds?.length) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  // Check if they already have a pending app
  const existing = await prisma.expertApplication.findFirst({
    where: { userId: session.user.id, status: "PENDING" }
  });

  if (existing) {
    return NextResponse.json({ error: "You already have a pending application." }, { status: 400 });
  }

  const app = await prisma.expertApplication.create({
    data: {
      userId: session.user.id,
      credentials,
      evidence,
      categories: { connect: categoryIds.map(id => ({ id })) }
    }
  });

  return NextResponse.json(app, { status: 201 });
}
