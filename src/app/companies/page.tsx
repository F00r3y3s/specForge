import { prisma } from "@/lib/db/prisma";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata = { title: "Company Directory | PetroHub" };

export default async function CompanyDirectoryPage() {
  const companies = await prisma.company.findMany({
    include: {
      _count: { select: { users: true, posts: true, solutions: true } }
    },
    orderBy: { createdAt: "desc" }
  });

  return (
    <div className="container max-w-6xl py-12 mx-auto px-4">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-4xl font-bold mb-2">Company Directory</h1>
          <p className="text-muted-foreground text-lg">Browse organizations driving the energy sector forward.</p>
        </div>
        <Link href="/companies/create">
          <Button variant="outline">Register Company</Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {companies.length === 0 && <p className="text-muted-foreground col-span-full">No companies registered yet. Be the first!</p>}
        {companies.map(company => (
          <Link href={`/companies/${company.id}`} key={company.id}>
            <Card className="hover:border-primary transition-all cursor-pointer h-full flex flex-col">
              <CardHeader>
                <div className="flex justify-between items-start mb-2">
                   <Badge variant="secondary">{company.sector}</Badge>
                   {company.verified && <Badge className="bg-green-500/10 text-green-600 hover:bg-green-500/20">✓ Verified</Badge>}
                </div>
                <CardTitle>{company.name}</CardTitle>
                <CardDescription className="line-clamp-2">{company.description || "No description provided."}</CardDescription>
              </CardHeader>
              <CardContent className="mt-auto grid grid-cols-3 gap-2 text-center border-t pt-4 text-sm text-muted-foreground">
                <div>
                  <div className="font-bold text-foreground">{company._count.users}</div>
                  <div className="text-xs">Members</div>
                </div>
                <div>
                  <div className="font-bold text-foreground">{company._count.posts}</div>
                  <div className="text-xs">Questions</div>
                </div>
                <div>
                  <div className="font-bold text-foreground">{company._count.solutions}</div>
                  <div className="text-xs">Solutions</div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
