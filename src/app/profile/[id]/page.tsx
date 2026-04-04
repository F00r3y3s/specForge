import { prisma } from "@/lib/db/prisma";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function ProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();

  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      company: true,
      badges: true,
      posts: { take: 5, orderBy: { createdAt: "desc" } }
    }
  });

  if (!user) notFound();

  const isSelf = session?.user?.id === user.id;

  if (!isSelf) {
    if (user.profileVisibility === "PRIVATE") {
      return <div className="text-center py-20 text-muted-foreground">This profile is private.</div>;
    }
    if (user.profileVisibility === "REGISTERED_ONLY" && !session?.user) {
      return <div className="text-center py-20 text-muted-foreground">You must be logged in to view this profile.</div>;
    }
  }

  const socialLinks = user.socialLinks ? JSON.parse(user.socialLinks) : {};
  const certifications = user.certifications ? JSON.parse(user.certifications) : [];
  const workHistory = user.workHistory ? JSON.parse(user.workHistory) : [];

  return (
    <div className="container max-w-4xl py-12 mx-auto px-4">
      <div className="bg-card border border-border rounded-xl p-8 mb-8 relative">
        {isSelf && (
          <Link href="/profile/edit" className="absolute top-8 right-8">
            <Button variant="outline" size="sm">Edit Profile</Button>
          </Link>
        )}
        <div className="flex items-center gap-6">
          <Avatar className="w-24 h-24">
            <AvatarImage src={user.image || ""} />
            <AvatarFallback className="text-2xl">{user.name?.[0]}</AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-3xl font-bold">{user.name}</h1>
            <p className="text-muted-foreground">{user.role}</p>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="secondary">Rep: {user.reputation}</Badge>
              {user.company && (
                <Link href={`/companies/${user.company.id}`}>
                  <Badge variant="outline" className="bg-primary/5 hover:bg-primary/10">🏢 {user.company.name}</Badge>
                </Link>
              )}
            </div>
            {user.badges.length > 0 && (
              <div className="flex gap-2 mt-4 flex-wrap">
                {user.badges.map(b => (
                  <Badge key={b.id} className="bg-blue-500/10 text-blue-600 hover:bg-blue-500/20">{b.badge}</Badge>
                ))}
              </div>
            )}
          </div>
        </div>

        {user.bio && (
          <div className="mt-8 border-t pt-8">
            <h3 className="font-semibold mb-2">About</h3>
            <p className="text-muted-foreground whitespace-pre-wrap">{user.bio}</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
          {certifications.length > 0 && (
            <div>
              <h3 className="font-semibold mb-4">Certifications</h3>
              <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
                {certifications.map((cert: string, i: number) => <li key={i}>{cert}</li>)}
              </ul>
            </div>
          )}
          {workHistory.length > 0 && (
            <div>
              <h3 className="font-semibold mb-4">Work History</h3>
              <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
                {workHistory.map((hist: string, i: number) => <li key={i}>{hist}</li>)}
              </ul>
            </div>
          )}
        </div>
      </div>

      <h3 className="text-2xl font-bold mb-6">Recent Posts</h3>
      <div className="space-y-4">
        {user.posts.length > 0 ? user.posts.map(post => (
          <div key={post.id} className="border border-border rounded-lg p-4 bg-card">
            <Link href={`/posts/${post.id}`} className="font-semibold hover:underline block mb-2">{post.title}</Link>
            <div className="text-xs text-muted-foreground">{new Date(post.createdAt).toLocaleDateString()}</div>
          </div>
        )) : (
          <p className="text-muted-foreground">No recent posts.</p>
        )}
      </div>
    </div>
  );
}
