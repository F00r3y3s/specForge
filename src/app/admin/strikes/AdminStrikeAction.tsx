"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { Check, Loader2 } from "lucide-react";

export function AdminStrikeAction({ strikeId }: { strikeId: string }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleResolve = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/strike-action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ strikeId, action: "RESOLVE" }),
      });

      if (!res.ok) throw new Error("Failed to resolve strike");
      router.refresh();
    } catch (error: any) {
      alert(error.message);
      setLoading(false);
    }
  };

  return (
    <div className="flex gap-2">
      <Button 
        variant="outline" 
        size="sm" 
        onClick={handleResolve} 
        disabled={loading}
        className="text-green-600 border-green-500 hover:bg-green-50"
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Check className="h-4 w-4 mr-1" />}
        Resolve & Override
      </Button>
    </div>
  );
}
