import { prisma } from "@/lib/db/prisma";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { AdminStrikeAction } from "@/app/admin/strikes/AdminStrikeAction";

export const metadata = { title: "Strikes Queue | Admin" };

export default async function AdminStrikesPage() {
  const strikes = await prisma.contentStrike.findMany({
    where: { isActive: true },
    include: {
      user: { select: { name: true, email: true } }
    },
    orderBy: { createdAt: "desc" }
  });

  if (strikes.length === 0) {
    return (
      <div>
        <h1 className="text-2xl font-bold mb-4">Strikes Queue</h1>
        <p className="text-muted-foreground">No active strikes to review.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Strikes Queue & Disputes</h1>
      
      <div className="space-y-4">
        {strikes.map((strike: any) => (
          <div key={strike.id} className="border border-border rounded-xl p-5 bg-card">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant={strike.severity === "SEVERE" ? "destructive" : strike.severity === "MODERATE" ? "default" : "secondary"}>
                    {strike.severity}
                  </Badge>
                  <span className="text-sm font-semibold">{strike.user.name} ({strike.user.email})</span>
                </div>
                <div className="text-muted-foreground text-sm font-medium mt-1">
                  Target: {strike.targetType} ({strike.targetId})
                </div>
              </div>
              <AdminStrikeAction strikeId={strike.id} />
            </div>

            <div className="space-y-2 border-t pt-4">
               <div className="text-sm p-3 bg-muted rounded-md">
                 <span className="font-semibold text-destructive">Reason:</span> {strike.reason}
               </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
