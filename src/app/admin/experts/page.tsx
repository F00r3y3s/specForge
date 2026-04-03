import { prisma } from "@/lib/db/prisma";
import { Badge } from "@/components/ui/badge";
import { AdminExpertAction } from "@/app/admin/experts/AdminExpertAction";

export const metadata = { title: "Expert Queue | Admin" };

export default async function ExpertQueuePage() {
  const apps = await prisma.expertApplication.findMany({
    where: { status: "PENDING" },
    include: {
      applicant: { select: { name: true, email: true, reputation: true } },
      categories: { select: { name: true } },
    },
    orderBy: { createdAt: "asc" }
  });

  if (apps.length === 0) {
    return (
      <div>
        <h1 className="text-2xl font-bold mb-4">Expert Verification Queue</h1>
        <p className="text-muted-foreground">No pending applications right now.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Expert Verification Queue</h1>
      
      <div className="space-y-4">
        {apps.map((app) => (
          <div key={app.id} className="border border-border rounded-xl p-5 bg-card">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-semibold text-lg">{app.applicant.name || "UnknownUser"}</h3>
                <p className="text-sm text-muted-foreground">{app.applicant.email} • {app.applicant.reputation} Rep</p>
                <div className="flex flex-wrap gap-1 mt-2">
                  {app.categories.map((c) => (
                    <Badge key={c.name} variant="secondary" className="text-xs">{c.name}</Badge>
                  ))}
                </div>
              </div>
              <AdminExpertAction appId={app.id} userId={app.userId} categoryIds={app.categories.map((c: any) => c.id)} />
            </div>

            <div className="space-y-3 text-sm border-t pt-4">
              <div>
                <span className="font-semibold text-muted-foreground uppercase text-xs tracking-wider">Credentials</span>
                <p className="mt-1">{app.credentials}</p>
              </div>
              <div>
                <span className="font-semibold text-muted-foreground uppercase text-xs tracking-wider">Verification Links</span>
                <p className="mt-1 whitespace-pre-wrap text-primary hover:underline">{app.evidence}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
