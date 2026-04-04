import { prisma } from "@/lib/db/prisma";

export async function evaluateUserBadges(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { badges: true }
  });

  if (!user) return;

  const currentBadges = user.badges.map(b => b.badge);
  const newBadges: { badge: any }[] = [];

  // Rules
  if (user.reputation >= 10 && !currentBadges.includes("CONTRIBUTOR")) {
    newBadges.push({ badge: "CONTRIBUTOR" });
  }
  
  if (user.reputation >= 100 && !currentBadges.includes("TRUSTED")) {
    newBadges.push({ badge: "TRUSTED" });
  }

  if (user.reputation >= 500 && !currentBadges.includes("VETERAN")) {
    newBadges.push({ badge: "VETERAN" });
  }

  if (user.solutionCount >= 1 && !currentBadges.includes("EXPERT_SOLVER")) {
    newBadges.push({ badge: "EXPERT_SOLVER" });
  }

  if (user.solutionCount >= 10 && !currentBadges.includes("TOP_SOLVER")) {
    newBadges.push({ badge: "TOP_SOLVER" });
  }

  if (newBadges.length > 0) {
    await prisma.userBadge.createMany({
      data: newBadges.map(b => ({
        userId,
        badge: b.badge
      })),
      skipDuplicates: true
    });
  }

  return newBadges;
}
