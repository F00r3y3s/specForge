"use client";

import { useTransition } from "react";
import { toggleVoteAction } from "@/app/actions/vote";
import { Button } from "@/components/ui/button";
import { ChevronUp, ChevronDown } from "lucide-react";
import { toast } from "sonner";

export function VoteButton({ 
  targetId, 
  targetType, 
  initialCount, 
  userVote 
}: { 
  targetId: string;
  targetType: "post" | "answer";
  initialCount: number;
  userVote?: 1 | -1 | null;
}) {
  const [isPending, startTransition] = useTransition();

  const handleVote = (val: 1 | -1) => {
    startTransition(async () => {
      try {
        await toggleVoteAction(targetId, targetType, val);
      } catch (err: any) {
        toast.error(err.message || "Failed to vote");
      }
    });
  };

  return (
    <div className="flex flex-col items-center gap-1">
      <Button 
        variant="ghost" 
        size="icon" 
        className={`h-10 w-10 rounded-full ${userVote === 1 ? 'text-primary bg-primary/10' : 'text-muted-foreground hover:bg-muted'}`}
        onClick={() => handleVote(1)}
        disabled={isPending}
      >
        <ChevronUp className="h-8 w-8" />
      </Button>
      <span className={`font-bold text-xl ${userVote ? 'text-primary' : 'text-foreground'}`}>{initialCount}</span>
      <Button 
        variant="ghost" 
        size="icon" 
        className={`h-10 w-10 rounded-full ${userVote === -1 ? 'text-destructive bg-destructive/10' : 'text-muted-foreground hover:bg-muted'}`}
        onClick={() => handleVote(-1)}
        disabled={isPending}
      >
        <ChevronDown className="h-8 w-8" />
      </Button>
    </div>
  );
}
