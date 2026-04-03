"use client";

import { useState } from "react";
import { Flag, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

export function FlagButton({ targetId, targetType }: { targetId: string; targetType: "POST" | "ANSWER" }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!reason.trim()) return;

    setLoading(true);
    try {
      const res = await fetch("/api/flags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetId, targetType, reason }),
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error);

      toast.success("Content flagged for moderation. Thank you.");
      setOpen(false);
      setReason("");
    } catch (err: any) {
      toast.error(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="text-[10px] text-muted-foreground hover:text-destructive flex items-center gap-1 uppercase font-semibold transition-colors outline-none cursor-pointer border-0 bg-transparent">
        <Flag className="h-3 w-3" /> Flag
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={submit}>
          <DialogHeader>
            <DialogTitle>Flag for Moderation</DialogTitle>
            <DialogDescription>
              Is this {targetType.toLowerCase()} inappropriate, spam, or abusive? Let our moderators know.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <Textarea
              placeholder="Why are you flagging this content?"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={4}
              required
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" variant="destructive" disabled={loading || !reason.trim()} className="gap-2">
              {loading && <Loader2 className="h-4 w-4 animate-spin" />} Submit Flag
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
