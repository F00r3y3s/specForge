import { prisma } from "@/lib/db/prisma";
import { Badge } from "@/components/ui/badge";
import { AdminUserAction } from "@/app/admin/users/AdminUserAction";

export const metadata = { title: "Manage Users | Admin" };

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      reputation: true,
      subscriptionTier: true,
      createdAt: true,
    }
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Manage Users</h1>
      
      <div className="border border-border rounded-xl bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-muted/50 text-muted-foreground uppercase text-xs">
              <tr>
                <th className="px-6 py-3 font-semibold">User</th>
                <th className="px-6 py-3 font-semibold">Role</th>
                <th className="px-6 py-3 font-semibold">Reputation</th>
                <th className="px-6 py-3 font-semibold">Joined</th>
                <th className="px-6 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-muted/20 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-semibold text-foreground">{u.name || "Anonymous"}</div>
                    <div className="text-muted-foreground text-xs">{u.email}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1 items-start">
                      <Badge variant={u.role === "ADMIN" ? "default" : u.role === "EXPERT" ? "secondary" : "outline"} className="text-[10px]">
                        {u.role}
                      </Badge>
                      {u.subscriptionTier === "PRO" && (
                        <Badge className="bg-purple-500/10 text-purple-600 hover:bg-purple-500/20 text-[10px] border-0">PRO</Badge>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 font-medium">{u.reputation}</td>
                  <td className="px-6 py-4 text-muted-foreground">{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-right">
                    <AdminUserAction userId={u.id} currentRole={u.role} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
