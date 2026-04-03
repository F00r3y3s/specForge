import { prisma } from "@/lib/db/prisma";
import { notFound } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function ProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      specializations: true,
      posts: {
        orderBy: { createdAt: "desc" },
        take: 5
      }
    }
  });

  if (!user) {
    notFound();
  }

  return (
    <div className="container max-w-4xl py-8 mx-auto w-full px-4">
      <div className="flex flex-col md:flex-row gap-8 items-start">
        <Card className="w-full md:w-1/3">
          <CardContent className="pt-6 flex flex-col items-center text-center">
            <Avatar className="w-24 h-24 mb-4">
              <AvatarImage src={user.image || ""} />
              <AvatarFallback className="text-2xl gradient-brand text-white">
                {user.name?.[0]?.toUpperCase() || "?"}
              </AvatarFallback>
            </Avatar>
            <h1 className="text-2xl font-bold">{user.name}</h1>
            <p className="text-muted-foreground mb-4">{user.role}</p>
            
            <div className="flex gap-2 mb-6">
              <Badge variant="secondary">Rep: {user.reputation}</Badge>
            </div>

            <div className="w-full text-left space-y-2">
              <h3 className="font-semibold text-sm">Experience</h3>
              <p className="text-sm text-muted-foreground">{user.experience || "No experience listed."}</p>
            </div>
          </CardContent>
        </Card>

        <div className="w-full md:w-2/3 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Specializations</CardTitle>
            </CardHeader>
            <CardContent>
              {user.specializations.length > 0 ? (
                <div className="flex gap-2 flex-wrap">
                  {user.specializations.map((spec: { id: string; name: string }) => (
                    <Badge key={spec.id}>{spec.name}</Badge>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-sm">No specializations set.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Posts</CardTitle>
            </CardHeader>
            <CardContent>
              {user.posts.length > 0 ? (
                <div className="space-y-4">
                  {user.posts.map((post: { id: string; title: string; body: string }) => (
                    <div key={post.id} className="border-b border-border/50 last:border-0 pb-4 last:pb-0">
                      <h4 className="font-medium text-primary hover:underline cursor-pointer">{post.title}</h4>
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{post.body}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-sm">No recent posts.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
