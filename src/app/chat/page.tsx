import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { prisma } from "@/lib/db/prisma";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Lock } from "lucide-react";

export const metadata = {
  title: "PetroBot AI Chat | PetroHub",
  description: "Ask PetroBot anything about the petroleum and gas industry. Powered by community knowledge.",
};

export default async function ChatPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/api/auth/signin?callbackUrl=/chat");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { subscriptionTier: true, role: true, reputation: true },
  });

  // Gate for FREE tier users (unless admin/expert)
  const isPremium =
    user?.subscriptionTier === "PRO" || user?.role === "ADMIN" || user?.role === "EXPERT";

  if (!isPremium) {
    return (
      <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center p-8">
        <div className="max-w-md text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
            <Lock className="h-8 w-8 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold mb-2">PetroBot is a Pro Feature</h1>
            <p className="text-muted-foreground">
              Upgrade to PetroHub Pro to get unlimited access to PetroBot, our AI assistant trained on industry knowledge.
            </p>
          </div>
          <div className="bg-muted/50 rounded-xl p-4 text-left space-y-2">
            {["RAG-powered answers from community posts", "Full conversation history", "Citation links to source posts", "200 AI queries per day"].map(f => (
              <div key={f} className="flex items-center gap-2 text-sm">
                <span className="text-primary">✓</span> {f}
              </div>
            ))}
          </div>
          <Link href="/pricing">
            <div className="inline-flex items-center gap-2 px-6 py-3 gradient-brand text-white rounded-lg font-semibold hover:opacity-90 transition-opacity cursor-pointer">
              ✦ Upgrade to Pro
            </div>
          </Link>
          <p className="text-xs text-muted-foreground">
            Already subscribed? <Link href="/settings" className="text-primary hover:underline">Check your settings</Link>
          </p>
        </div>
      </div>
    );
  }

  return <ChatInterface session={session} />;
}
