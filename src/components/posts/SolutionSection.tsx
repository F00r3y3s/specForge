"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import DOMPurify from "isomorphic-dompurify";
import { Check, Edit, Trash, Lock, MessageSquare } from "lucide-react";
import { proposeSolutionAction, updateSolutionStatusAction } from "@/app/actions/solution";
import dynamic from "next/dynamic";
import { Badge } from "@/components/ui/badge";

const TiptapEditor = dynamic(() => import("@/components/editor/Tiptap").then((m) => m.TiptapEditor), { ssr: false });

export function SolutionSection({
  postId,
  solutions,
  isPostAuthor,
  currentUserId
}: {
  postId: string;
  solutions: any[];
  isPostAuthor: boolean;
  currentUserId?: string;
}) {
  const [proposing, setProposing] = useState(false);

  const handleCheckout = async (solutionId: string) => {
    try {
      // First, atomic DB update to AGREED (handled by checkout API or action)
      await updateSolutionStatusAction(solutionId, "AGREED");

      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ solutionId }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert(data.error || "Failed to initiate checkout");
      }
    } catch (err: any) {
      alert("Error checking out: " + err.message);
    }
  };

  return (
    <div className="mt-12 bg-muted/5 p-6 rounded-lg border border-border">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Solutions Marketplace</h2>
        {currentUserId && !isPostAuthor && (
          <Button onClick={() => setProposing(!proposing)} variant={proposing ? "outline" : "default"}>
            {proposing ? "Cancel" : "Propose Solution"}
          </Button>
        )}
      </div>

      {proposing && (
        <div className="mb-8 p-4 border border-primary/20 rounded-lg bg-background">
          <h3 className="font-semibold mb-4">Propose a Solution</h3>
          <form action={async (formData) => {
             const res = await proposeSolutionAction(null, formData);
             if (res.error) alert(res.error);
             else setProposing(false);
          }} className="space-y-4">
            <input type="hidden" name="problemId" value={postId} />
            <div className="space-y-2">
              <label className="text-sm font-semibold">Preview Text (Publicly Visible)</label>
              <textarea name="previewText" className="w-full h-24 p-2 bg-background border rounded-md" required placeholder="Explain your approach..." />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-semibold">Full Solution (Locked until bought)</label>
              <TiptapEditor content="" onChange={(html) => {
                 const input = document.getElementById("solution-body") as HTMLInputElement;
                 if (input) input.value = html;
              }} />
              <input type="hidden" id="solution-body" name="body" required />
            </div>

            <div className="flex gap-4 items-end">
              <div className="space-y-2">
                <label className="text-sm font-semibold">Type</label>
                <select name="isFree" className="bg-background border rounded-md p-2 h-10 w-[150px]">
                  <option value="true">Free</option>
                  <option value="false">Paid</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold">Price ($)</label>
                <input type="number" name="price" className="bg-background border rounded-md p-2 h-10 w-[150px]" min="1" step="0.01" />
              </div>
              <Button type="submit">Submit Proposal</Button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-8">
        {solutions.map(solution => {
          const isOwner = isPostAuthor;
          const isSolver = currentUserId === solution.authorId;
          const canViewBody = solution.isFree || solution.status === "PAID" || isSolver;

          return (
            <div key={solution.id} className={`flex gap-4 p-4 rounded-lg border bg-card ${solution.status === 'PAID' ? 'border-primary/50 bg-primary/5' : ''}`}>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-2">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={solution.author?.image || ""} />
                      <AvatarFallback>{solution.author?.name?.[0]}</AvatarFallback>
                    </Avatar>
                    <div className="leading-none">
                      <Link href={`/profile/${solution.authorId}`} className="font-semibold text-sm hover:underline">{solution.author?.name}</Link>
                      <div className="text-xs text-muted-foreground mt-1">
                        {solution.isFree ? <Badge variant="secondary" className="text-[10px]">Free</Badge> : <Badge className="text-[10px]">Paid: ${solution.price}</Badge>}
                        <span className="ml-2 uppercase tracking-wide font-semibold text-[10px]">{solution.status}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mb-4">
                  <h4 className="font-semibold text-sm mb-2 text-muted-foreground">Preview:</h4>
                  <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(solution.previewText || "") }} className="prose prose-sm dark:prose-invert" />
                </div>

                {canViewBody ? (
                  <div className="mt-4 pt-4 border-t border-border">
                    <h4 className="font-semibold text-sm mb-2 text-primary">Full Solution / Delivery:</h4>
                    <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(solution.body) }} className="prose prose-sm dark:prose-invert" />
                  </div>
                ) : (
                  <div className="mt-4 pt-4 border-t border-border bg-muted/20 rounded-md p-6 flex flex-col items-center justify-center text-center">
                    <Lock className="w-8 h-8 text-muted-foreground mb-2" />
                    <h4 className="font-bold mb-1">Content Locked</h4>
                    <p className="text-sm text-muted-foreground mb-4">Purchase this solution to view the full deliverables and methodology.</p>
                    {isOwner && solution.status === "PROPOSED" && (
                      <Button onClick={() => handleCheckout(solution.id)}>
                        Accept & Pay ${solution.price}
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
        {solutions.length === 0 && !proposing && (
          <p className="text-sm text-muted-foreground text-center py-4">No solutions proposed yet.</p>
        )}
      </div>
    </div>
  );
}
