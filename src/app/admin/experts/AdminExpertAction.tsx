"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Check, X, Loader2 } from "lucide-react";
import { toast } from "sonner";

export function AdminExpertAction({ appId, userId, categoryIds }: { appId: string; userId: string; categoryIds?: string[] }) {
  const router = useRouter();
  const [loading, setLoading] = useState<"approve" | "reject" | null>(null);

  async function handleAction(action: "approve" | "reject") {
    setLoading(action);
    try {
      const res = await fetch(`/api/admin/expert/${appId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, userId }),
      });
      if (!res.ok) throw new Error("Failed to process application");
      toast.success(`Application ${action}d successfully`);
      router.refresh();
    } catch {
      toast.error("Something went wrong");
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="flex gap-2">
      <Button 
        variant="destructive" 
        size="sm" 
        onClick={() => handleAction("reject")}
        disabled={!!loading}
        className="gap-1.5"
      >
        {loading === "reject" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <X className="h-3.5 w-3.5" />}
        Reject
      </Button>
      <Button 
        size="sm" 
        onClick={() => handleAction("approve")}
        disabled={!!loading}
        className="gap-1.5 bg-green-600 hover:bg-green-700 text-white border-0"
      >
        {loading === "approve" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
        Approve
      </Button>
    </div>
  );
}
