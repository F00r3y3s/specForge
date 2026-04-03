"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Check, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";

export function AdminFlagAction({ targetId, targetType }: { targetId: string; targetType: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState<"delete" | "dismiss" | null>(null);

  async function handleAction(action: "delete" | "dismiss") {
    setLoading(action);
    try {
      const res = await fetch(`/api/admin/flag-action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, targetId, targetType }),
      });
      if (!res.ok) throw new Error("Failed to process flag");
      
      toast.success(action === "delete" ? "Content deleted safely." : "Flags have been dismissed.");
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
        variant="outline" 
        size="sm" 
        onClick={() => handleAction("dismiss")}
        disabled={!!loading}
        className="gap-1.5"
      >
        {loading === "dismiss" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5 text-green-500" />}
        Dismiss Flags
      </Button>
      <Button 
        variant="destructive"
        size="sm" 
        onClick={() => {
          if (confirm(`Are you sure you want to permanently delete this ${targetType}?`)) handleAction("delete")
        }}
        disabled={!!loading}
        className="gap-1.5"
      >
        {loading === "delete" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
        Delete Content
      </Button>
    </div>
  );
}
