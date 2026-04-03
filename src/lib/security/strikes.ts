import { prisma } from "@/lib/db/prisma";

export async function issueStrike(userId: string, targetType: string, targetId: string, flagCategories: string[]) {
  // Simplistic severity evaluation
  let severity: "MINOR" | "MODERATE" | "SEVERE" = "MINOR";
  
  const severeCategories = ["hate", "hate/threatening", "self-harm", "sexual", "sexual/minors"];
  const moderateCategories = ["violence", "violence/graphic", "harassment"];
  
  if (flagCategories.some(cat => severeCategories.includes(cat))) {
    severity = "SEVERE";
  } else if (flagCategories.some(cat => moderateCategories.includes(cat))) {
    severity = "MODERATE";
  }

  await prisma.contentStrike.create({
    data: {
      userId,
      reason: `Automated Moderation Failure: ${flagCategories.join(', ')}`,
      severity,
      targetType,
      targetId,
    }
  });
}
