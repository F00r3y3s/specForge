"use server";

import { prisma } from "@/lib/db/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

export async function createCompanyAction(prevState: unknown, formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) return { error: "Unauthorized" };

  const name = formData.get("name") as string;
  const sector = formData.get("sector") as string;
  const description = formData.get("description") as string;
  const website = formData.get("website") as string;

  if (!name || !sector) return { error: "Name and Region are required" };

  // Generate an arbitrary invite code
  const inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();

  try {
    const company = await prisma.company.create({
      data: {
        name,
        sector,
        description,
        website,
        inviteCode,
        users: { connect: { id: session.user.id } }
      }
    });

    revalidatePath("/companies");
    return { success: true, companyId: company.id };
  } catch (error) {
    console.error("Create company error:", error);
    return { error: "Failed to create company" };
  }
}

export async function joinCompanyAction(prevState: unknown, formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) return { error: "Unauthorized" };

  const inviteCode = formData.get("inviteCode") as string;
  if (!inviteCode) return { error: "Invite code is required" };

  try {
    const company = await prisma.company.findUnique({
      where: { inviteCode }
    });

    if (!company) return { error: "Invalid invite code" };

    await prisma.user.update({
      where: { id: session.user.id },
      data: { companyId: company.id }
    });

    revalidatePath("/companies");
    revalidatePath(`/profile/${session.user.id}`);
    revalidatePath(`/companies/${company.id}`);
    
    return { success: true, companyId: company.id };
  } catch (error) {
    console.error("Join company error:", error);
    return { error: "Failed to join company" };
  }
}
