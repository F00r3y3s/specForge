import { prisma } from "@/lib/db/prisma";
import { auth } from "@/auth";
import Link from "next/link";
import { Check, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PricingButton } from "@/app/pricing/PricingButton";

export const metadata = {
  title: "Pricing | PetroHub",
  description: "Upgrade to PetroHub Pro for unlimited AI access, advanced search, and expert tools.",
};

const MONTHLY_PRICE_ID = process.env.NEXT_PUBLIC_STRIPE_MONTHLY_PRICE_ID || "";
const ANNUAL_PRICE_ID = process.env.NEXT_PUBLIC_STRIPE_ANNUAL_PRICE_ID || "";

const freeFeatures = [
  "Browse all community posts",
  "Ask questions & post answers",
  "Vote & comment (reputation-gated)",
  "Basic keyword search",
  "10 AI queries per day",
];

const proFeatures = [
  "Everything in Free",
  "✦ Unlimited PetroBot AI Chat",
  "✦ RAG-powered answers with citations",
  "✦ AI duplicate detection on posts",
  "✦ AI tag suggestions",
  "✦ 200 AI queries per day",
  "✦ Pro badge on your profile",
  "Priority support",
];

export default async function PricingPage({ searchParams }: { searchParams: Promise<{ upgraded?: string; cancelled?: string }> }) {
  const { upgraded, cancelled } = await searchParams;
  const session = await auth();

  const user = session?.user?.id
    ? await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { subscriptionTier: true },
      })
    : null;

  const isPro = user?.subscriptionTier === "PRO";

  return (
    <div className="container max-w-5xl py-16 mx-auto px-4">
      {upgraded && (
        <div className="mb-8 p-4 bg-green-500/10 border border-green-500/30 rounded-lg text-center text-green-600 font-semibold">
          🎉 Welcome to Pro! Your AI features are now unlocked.
        </div>
      )}
      {cancelled && (
        <div className="mb-8 p-4 bg-amber-500/10 border border-amber-500/30 rounded-lg text-center text-amber-600">
          Checkout was cancelled. No charges were made.
        </div>
      )}

      <div className="text-center mb-14">
        <Badge className="mb-4 gradient-brand text-white border-0">Simple Pricing</Badge>
        <h1 className="text-4xl md:text-5xl font-black mb-4">
          Level up your <span className="text-gradient-brand">petroleum expertise</span>
        </h1>
        <p className="text-muted-foreground text-lg max-w-xl mx-auto">
          PetroHub is free to browse and contribute. Upgrade for AI-powered research, automated insights, and expert tools.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        {/* Free */}
        <div className="border border-border rounded-2xl p-8 bg-card">
          <div className="mb-6">
            <h2 className="text-2xl font-bold mb-1">Community</h2>
            <div className="text-4xl font-black">$0</div>
            <p className="text-muted-foreground text-sm">Free forever</p>
          </div>
          <ul className="space-y-3 mb-8">
            {freeFeatures.map((f) => (
              <li key={f} className="flex gap-2 items-start text-sm">
                <Check className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                {f}
              </li>
            ))}
          </ul>
          {session ? (
            <div className="w-full text-center py-2.5 border rounded-lg text-muted-foreground text-sm">
              Your current plan
            </div>
          ) : (
            <Link href="/signup" className="block w-full text-center py-2.5 border rounded-lg hover:bg-muted transition-colors text-sm font-medium">
              Get started free
            </Link>
          )}
        </div>

        {/* Pro */}
        <div className="border-2 border-primary rounded-2xl p-8 bg-card relative overflow-hidden">
          <div className="absolute top-4 right-4">
            <Badge className="gradient-brand text-white border-0 text-xs">Most Popular</Badge>
          </div>
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-2xl font-bold">Pro</h2>
              <Zap className="h-5 w-5 text-primary" />
            </div>
            <div className="text-4xl font-black">$19<span className="text-xl font-normal text-muted-foreground">/mo</span></div>
            <p className="text-muted-foreground text-sm">or $149/year (save 35%)</p>
          </div>
          <ul className="space-y-3 mb-8">
            {proFeatures.map((f) => (
              <li key={f} className="flex gap-2 items-start text-sm">
                <Check className={`h-4 w-4 flex-shrink-0 mt-0.5 ${f.startsWith("✦") ? "text-primary" : "text-green-500"}`} />
                <span className={f.startsWith("✦") ? "font-medium" : ""}>{f.replace("✦ ", "")}</span>
              </li>
            ))}
          </ul>

          <PricingButton
            isPro={isPro}
            isLoggedIn={!!session}
            monthlyPriceId={MONTHLY_PRICE_ID}
            annualPriceId={ANNUAL_PRICE_ID}
          />
        </div>
      </div>

      <div className="mt-10 text-center text-sm text-muted-foreground">
        Payments are processed securely by Stripe. Cancel anytime from your settings.
      </div>
    </div>
  );
}
