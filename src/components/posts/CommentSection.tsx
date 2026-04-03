"use client";

import React, { useActionState, useState } from "react";
import { createCommentAction } from "@/app/actions/comment";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function CommentSection({ 
  comments, 
  postId, 
  answerId 
}: { 
  comments: any[];
  postId?: string;
  answerId?: string;
}) {
  const [state, action, isPending] = useActionState(createCommentAction, undefined);
  const [showInput, setShowInput] = useState(false);

  return (
    <div className="mt-4 pl-4 border-l-2 border-muted space-y-3 w-full">
      {comments.map(c => (
        <div key={c.id} className="text-sm border-b border-border/50 pb-2">
          {c.body} – <span className="font-medium text-primary">{c.author?.name || "Unknown"}</span> <span className="text-muted-foreground text-xs">{new Date(c.createdAt).toLocaleDateString()}</span>
        </div>
      ))}
      
      {!showInput && (
        <button onClick={() => setShowInput(true)} className="text-xs font-semibold text-muted-foreground hover:text-primary transition-colors">
          Add a comment
        </button>
      )}

      {showInput && (
        <form action={(fd) => { action(fd); setShowInput(false); }} className="flex gap-2 items-start mt-2">
          {postId && <input type="hidden" name="postId" value={postId} />}
          {answerId && <input type="hidden" name="answerId" value={answerId} />}
          <div className="flex-1 space-y-1">
             <Input name="body" placeholder="Write a comment..." className="h-8 text-sm" required />
             {state?.error && <p className="text-red-500 text-xs">{state.error}</p>}
          </div>
          <Button size="sm" type="submit" disabled={isPending} className="h-8">Comment</Button>
        </form>
      )}
    </div>
  );
}
