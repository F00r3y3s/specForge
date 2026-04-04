"use server";

import { prisma } from "@/lib/db/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import { ProfileVisibility } from "@prisma/client";

export async function updateProfileAction(prevState: unknown, formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) return { error: "Unauthorized" };

  const bio = formData.get("bio") as string;
  const visibilityRaw = formData.get("visibility") as string;
  const linkedin = formData.get("linkedin") as string;
  const twitter = formData.get("twitter") as string;
  const website = formData.get("website") as string;

  // Process certs and history as multiline text -> json array simplistic
  const certsRaw = formData.get("certifications") as string;
  const historyRaw = formData.get("workHistory") as string;

  try {
    const certifications = certsRaw ? JSON.stringify(certsRaw.split("\n").filter(Boolean)) : JSON.stringify([]);
    const workHistory = historyRaw ? JSON.stringify(historyRaw.split("\n").filter(Boolean)) : JSON.stringify([]);
    const socialLinks = JSON.stringify({ linkedin, twitter, website });

    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        bio,
        certifications,
        workHistory,
        socialLinks,
        profileVisibility: visibilityRaw as ProfileVisibility || "PUBLIC"
      }
    });

    revalidatePath(`/profile/${session.user.id}`);
    revalidatePath("/profile/edit");
    return { success: true };
  } catch (error) {
    console.error("Failed to update profile", error);
    return { error: "Failed to update profile" };
  }
}
