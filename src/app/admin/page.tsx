import { prisma } from "@/lib/db/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, FileText, CheckCircle, ShieldCheck } from "lucide-react";

export const metadata = {
  title: "Admin Dashboard | PetroHub",
};

export default async function AdminDashboardPage() {
  const [
    totalUsers,
    totalPosts,
    totalAnswers,
    proSubs,
    pendingApps
  ] = await Promise.all([
    prisma.user.count(),
    prisma.post.count(),
    prisma.answer.count(),
    prisma.subscription.count({ where: { status: "ACTIVE", plan: "PRO" } }),
    prisma.expertApplication.count({ where: { status: "PENDING" } })
  ]);

  const stats = [
    { title: "Total Users", value: totalUsers, icon: Users, color: "text-blue-500" },
    { title: "Total Posts", value: totalPosts, icon: FileText, color: "text-indigo-500" },
    { title: "Total Answers", value: totalAnswers, icon: CheckCircle, color: "text-green-500" },
    { title: "Active Pro Subs", value: proSubs, icon: ShieldCheck, color: "text-purple-500" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Platform Overview</h1>
        <p className="text-muted-foreground">Key health metrics and pending tasks.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{s.title}</CardTitle>
              <s.icon className={`h-4 w-4 ${s.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{s.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="border-amber-500/20 bg-amber-500/5">
          <CardHeader>
            <CardTitle className="text-amber-700">Pending Expert Applications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-amber-600 mb-2">{pendingApps}</div>
            <p className="text-sm text-amber-700/80">Users waiting for credential review.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
