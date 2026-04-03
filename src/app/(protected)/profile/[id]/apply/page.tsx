import { auth } from "@/auth";
import { prisma } from "@/lib/db/prisma";
import { redirect } from "next/navigation";
import { ApplyExpertForm } from "./ApplyExpertForm";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck } from "lucide-react";

export const metadata = {
  title: "Apply for Expert Verification | PetroHub",
};

export default async function ApplyExpertPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  const { id } = await params;

  if (session?.user?.id !== id) {
    redirect(`/profile/${id}`);
  }

  // Ensure they don't already have an approved or pending app
  const ex = await prisma.expertApplication.findFirst({
    where: { userId: id, status: { in: ["PENDING", "APPROVED"] } }
  });

  if (ex?.status === "PENDING") {
    return (
      <div className="max-w-3xl mx-auto py-12 px-4 text-center">
        <h1 className="text-2xl font-bold mb-2">Application Pending</h1>
        <p className="text-muted-foreground">Your expert application is currently under review.</p>
      </div>
    );
  }

  const user = await prisma.user.findUnique({ where: { id }, select: { role: true } });
  if (user?.role === "EXPERT") {
    return (
      <div className="max-w-3xl mx-auto py-12 px-4 text-center">
        <h1 className="text-2xl font-bold mb-2 text-green-600">You are already verified!</h1>
        <p className="text-muted-foreground">You already hold the Expert badge.</p>
      </div>
    );
  }

  const categories = await prisma.category.findMany({ select: { id: true, name: true } });

  return (
    <div className="max-w-3xl mx-auto py-10 px-4">
      <div className="mb-8">
        <Badge className="mb-3 bg-amber-500/10 text-amber-700 border-amber-500/30 hover:bg-amber-500/20">
          <ShieldCheck className="h-3.5 w-3.5 mr-1" />
          Verification
        </Badge>
        <h1 className="text-3xl font-black mb-3">Become a Verified Expert</h1>
        <p className="text-muted-foreground">
          Verified Experts receive a distinct badge on their answers within their authorized categories, 
          signaling to the community that the information comes from a proven professional.
        </p>
      </div>

      <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
        <ApplyExpertForm categories={categories} userId={id} />
      </div>
    </div>
  );
}
