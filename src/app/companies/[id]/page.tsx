import { prisma } from "@/lib/db/prisma";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default async function CompanyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();

  const company = await prisma.company.findUnique({
    where: { id },
    include: {
      users: { select: { id: true, name: true, role: true, image: true, reputation: true } },
      posts: { take: 5, orderBy: { createdAt: "desc" }, select: { id: true, title: true, createdAt: true, type: true } },
      solutions: { take: 5, orderBy: { problem: { createdAt: "desc" } }, include: { problem: { select: { id: true, title: true } } } }
    }
  });

  if (!company) notFound();

  const isMember = session?.user?.id && company.users.some(u => u.id === session.user?.id);

  return (
    <div className="container max-w-5xl py-12 mx-auto px-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4 border-b border-border pb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Badge variant="outline" className="text-sm py-1 font-bold">{company.sector}</Badge>
            {company.verified && <Badge className="bg-green-500/10 text-green-600">✓ Verified Organization</Badge>}
          </div>
          <h1 className="text-4xl font-black mb-2">{company.name}</h1>
          {company.website && (
            <a href={company.website} target="_blank" rel="noreferrer" className="text-primary hover:underline text-sm font-medium">
              {company.website}
            </a>
          )}
        </div>
        
        {isMember && (
          <div className="bg-muted p-4 rounded-lg text-sm border">
            <div className="font-bold mb-1">Company Invite Code</div>
            <div className="text-2xl font-mono tracking-widest text-primary">{company.inviteCode}</div>
            <div className="text-xs text-muted-foreground mt-1">Share with colleagues to join.</div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">
          <section>
            <h2 className="text-2xl font-bold mb-4">About</h2>
            <p className="text-muted-foreground whitespace-pre-line leading-relaxed">
              {company.description || "No corporate description provided."}
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4 border-b pb-2">Recent Public Questions</h2>
            {company.posts.length > 0 ? (
              <div className="space-y-3">
                {company.posts.map(post => (
                  <div key={post.id} className="p-4 border rounded-lg bg-card">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="secondary" className="text-[10px]">{post.type}</Badge>
                      <span className="text-xs text-muted-foreground">{new Date(post.createdAt).toLocaleDateString()}</span>
                    </div>
                    <Link href={`/posts/${post.id}`} className="font-semibold hover:underline">
                      {post.title}
                    </Link>
                  </div>
                ))}
              </div>
            ) : <p className="text-muted-foreground">No recent questions.</p>}
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4 border-b pb-2">Marketplace Solutions Delivered</h2>
            {company.solutions.length > 0 ? (
              <div className="space-y-3">
                {company.solutions.map(sol => (
                  <div key={sol.id} className="p-4 border rounded-lg bg-card">
                    <span className="text-xs text-muted-foreground block mb-1">Provided solution for:</span>
                    <Link href={`/posts/${sol.problem?.id}`} className="font-semibold hover:underline text-primary">
                      {sol.problem?.title}
                    </Link>
                  </div>
                ))}
              </div>
            ) : <p className="text-muted-foreground">No solutions delivered yet.</p>}
          </section>
        </div>

        <div className="space-y-6">
          <div className="bg-card border rounded-xl p-6">
            <h3 className="font-bold text-lg mb-4">Directory ({company.users.length} members)</h3>
            <div className="space-y-4">
              {company.users.map(user => (
                <div key={user.id} className="flex items-center gap-3">
                  <Avatar className="w-10 h-10 border border-border">
                    <AvatarImage src={user.image || ""} />
                    <AvatarFallback>{user.name?.[0]}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <Link href={`/profile/${user.id}`} className="font-semibold text-sm hover:underline truncate block">
                      {user.name}
                    </Link>
                    <div className="text-xs text-muted-foreground mt-0.5">Rep: {user.reputation}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
