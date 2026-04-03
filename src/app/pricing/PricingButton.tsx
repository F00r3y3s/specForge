"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

export function PricingButton({
  isPro,
  isLoggedIn,
  monthlyPriceId,
  annualPriceId,
}: {
  isPro: boolean;
  isLoggedIn: boolean;
  monthlyPriceId: string;
  annualPriceId: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState<"monthly" | "annual" | "portal" | null>(null);

  async function checkout(priceId: string, type: "monthly" | "annual") {
    if (!isLoggedIn) { router.push("/login?callbackUrl=/pricing"); return; }
    setLoading(type);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priceId }),
      });
      const data = await res.json();
      if (data.url) { window.location.href = data.url; }
      else { toast.error(data.error || "Checkout failed"); }
    } catch { toast.error("Something went wrong"); }
    finally { setLoading(null); }
  }

  async function openPortal() {
    setLoading("portal");
    try {
      const res = await fetch("/api/stripe/portal", { method: "POST" });
      const data = await res.json();
      if (data.url) { window.location.href = data.url; }
      else { toast.error(data.error || "Could not open portal"); }
    } catch { toast.error("Something went wrong"); }
    finally { setLoading(null); }
  }

  if (isPro) {
    return (
      <div className="space-y-3">
        <div className="w-full text-center py-2.5 bg-green-500/10 border border-green-500/30 rounded-lg text-green-600 text-sm font-semibold">
          ✓ You're on Pro
        </div>
        <Button variant="outline" className="w-full" onClick={openPortal} disabled={!!loading}>
          {loading === "portal" ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
          Manage Subscription
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <Button
        className="w-full gradient-brand text-white border-0 hover:opacity-90 font-semibold"
        onClick={() => checkout(monthlyPriceId, "monthly")}
        disabled={!!loading || !monthlyPriceId}
      >
        {loading === "monthly" ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
        Subscribe Monthly — $19/mo
      </Button>
      <Button
        variant="outline"
        className="w-full border-primary/30 hover:bg-primary/5"
        onClick={() => checkout(annualPriceId, "annual")}
        disabled={!!loading || !annualPriceId}
      >
        {loading === "annual" ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
        Subscribe Annually — $149/yr
        <span className="ml-2 text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded-full">Save 35%</span>
      </Button>
    </div>
  );
}
