"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Trash2, ShieldCheck, ShieldAlert, Loader2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

export function AdminUserAction({ userId, currentRole }: { userId: string; currentRole: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleAction(action: "MAKE_ADMIN" | "MAKE_USER") {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/user-action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, action }),
      });
      if (!res.ok) throw new Error("Failed");
      toast.success("User role updated");
      router.refresh();
    } catch {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-3 outline-none disabled:pointer-events-none disabled:opacity-50">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Manage"}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>User Actions</DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        {currentRole !== "ADMIN" ? (
          <DropdownMenuItem onClick={() => {
            if (confirm("Promote this user to Admin?")) handleAction("MAKE_ADMIN");
          }}>
            <ShieldCheck className="h-4 w-4 mr-2 text-primary" /> Promote to Admin
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem onClick={() => {
            if (confirm("Demote this Admin?")) handleAction("MAKE_USER");
          }}>
            <ShieldAlert className="h-4 w-4 mr-2 text-destructive" /> Demote to User
          </DropdownMenuItem>
        )}
        
        {/* Deletion of users deliberately excluded for V1 to preserve data integrity, 
            usually in Q&A we ban/suspend instead. We will just disable the delete option for now. */}
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled className="text-muted-foreground opacity-50 cursor-not-allowed">
          <Trash2 className="h-4 w-4 mr-2" /> Ban User (Coming Soon)
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
