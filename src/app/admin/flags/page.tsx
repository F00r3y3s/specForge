import { prisma } from "@/lib/db/prisma";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { AdminFlagAction } from "@/app/admin/flags/AdminFlagAction";

export const metadata = { title: "Moderation Queue | Admin" };

export default async function AdminFlagsPage() {
  const flags = await prisma.flag.findMany({
    where: { resolved: false },
    include: {
      user: { select: { name: true, email: true } }
    },
    orderBy: { createdAt: "asc" }
  });

  if (flags.length === 0) {
    return (
      <div>
        <h1 className="text-2xl font-bold mb-4">Moderation Queue</h1>
        <p className="text-muted-foreground">No flagged content right now.</p>
      </div>
    );
  }

  // Group flags by targetId to see multiple flags on the same post
  const grouped = flags.reduce((acc: any, flag: any) => {
    if (!acc[flag.targetId]) acc[flag.targetId] = { type: flag.targetType, targetId: flag.targetId, flags: [] };
    acc[flag.targetId].flags.push(flag);
    return acc;
  }, {} as Record<string, any>);

  const items = Object.values(grouped);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Moderation Queue</h1>
      
      <div className="space-y-4">
        {items.map((item: any) => (
          <div key={item.targetId} className="border border-border rounded-xl p-5 bg-card">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant="destructive">{item.type}</Badge>
                  <span className="text-sm font-semibold">{item.flags.length} Flag{item.flags.length > 1 ? "s" : ""}</span>
                </div>
                <Link 
                  href={item.type === "POST" ? `/posts/${item.targetId}` : `/search`} // simplification for where to view it
                  target="_blank"
                  className="text-primary hover:underline text-sm font-medium"
                >
                  View Content →
                </Link>
              </div>
              <AdminFlagAction targetId={item.targetId} targetType={item.type} />
            </div>

            <div className="space-y-2 border-t pt-4">
              {item.flags.map((f: any) => (
                <div key={f.id} className="text-sm p-3 bg-muted rounded-md line-clamp-2">
                  <span className="font-semibold">{f.user.name || "User"}:</span> {f.reason}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
