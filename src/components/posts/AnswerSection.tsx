"use client";

import { useActionState, useState, useTransition } from "react";
import { createAnswerAction, acceptAnswerAction, deleteAnswerAction, updateAnswerAction } from "@/app/actions/answer";
import dynamic from "next/dynamic";
const TiptapEditor = dynamic(() => import("@/components/editor/Tiptap").then((mod) => mod.TiptapEditor), { ssr: false });
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import DOMPurify from "isomorphic-dompurify";
import { Check, Edit, Trash, X } from "lucide-react";
import { VoteButton } from "./VoteButton";
import { CommentSection } from "./CommentSection";
import { FlagButton } from "./FlagButton";

export function AnswerSection({ 
  postId, 
  answers, 
  isPostAuthor,
  currentUserId
}: { 
  postId: string;
  answers: any[];
  isPostAuthor: boolean;
  currentUserId?: string;
}) {
  const [state, formAction, isPending] = useActionState(createAnswerAction, undefined);
  const [body, setBody] = useState("");
  const [isAccepting, startTransition] = useTransition();
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleAccept = (answerId: string) => {
    startTransition(async () => {
      try {
        await acceptAnswerAction(answerId);
      } catch (err: any) {
        alert(err.message || "Failed to accept answer");
      }
    });
  };

  return (
    <div className="mt-12">
      <h2 className="text-2xl font-bold mb-6">{answers.length} {answers.length === 1 ? "Answer" : "Answers"}</h2>
      
      <div className="space-y-8 mb-12">
        {answers.map(answer => {
          const userVote = currentUserId ? answer.votes?.find((v:any) => v.userId === currentUserId)?.value : null;
          const isAnswerAuthor = currentUserId === answer.authorId;
          const isEditing = editingId === answer.id;
          
          return (
            <div key={answer.id} className={`flex gap-4 p-4 rounded-lg border ${answer.isAccepted ? "border-green-500 bg-green-50 dark:bg-green-900/10" : "border-border bg-card"}`}>
              <div className="flex flex-col items-center gap-4">
                <VoteButton 
                  targetId={answer.id} 
                  targetType="answer" 
                  initialCount={answer.voteCount} 
                  userVote={userVote}
                />
                
                {answer.isAccepted && (
                  <div className="flex flex-col items-center mt-2">
                    <Check className="h-8 w-8 text-green-600" />
                    <span className="text-[10px] font-bold text-green-600">Accepted</span>
                  </div>
                )}
                
                {!answer.isAccepted && isPostAuthor && (
                  <Button 
                    variant="outline" 
                    size="icon" 
                    title="Accept this answer"
                    className="h-8 w-8 rounded-full border-green-500 text-green-600 hover:bg-green-50 mt-2"
                    onClick={() => handleAccept(answer.id)}
                    disabled={isAccepting}
                  >
                    <Check className="h-5 w-5" />
                  </Button>
                )}
              </div>
              
              <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {isEditing ? (
                  <EditAnswerForm answer={answer} onCancel={() => setEditingId(null)} />
                ) : (
                  <div 
                    className="prose prose-sm max-w-none dark:prose-invert mb-4 break-words"
                    dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(answer.body) }}
                  />
                )}
                
                <div className="mt-auto flex justify-between items-end">
                  <div className="flex items-center gap-2">
                    {isAnswerAuthor && !isEditing && (
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" onClick={() => setEditingId(answer.id)} className="h-8 text-xs text-muted-foreground hover:text-primary">
                          <Edit className="h-3 w-3 mr-1" /> Edit
                        </Button>
                        <form action={deleteAnswerAction.bind(null, answer.id)}>
                          <Button variant="ghost" size="sm" type="submit" className="h-8 text-xs text-muted-foreground hover:text-destructive">
                            <Trash className="h-3 w-3 mr-1" /> Delete
                          </Button>
                        </form>
                      </div>
                    )}
                    {currentUserId && currentUserId !== answer.authorId && (
                      <FlagButton targetId={answer.id} targetType="ANSWER" />
                    )}
                  </div>
                  <div className="bg-muted/40 p-3 rounded-lg text-sm min-w-48">
                    <div className="text-muted-foreground text-xs mb-2">
                      answered {new Date(answer.createdAt).toLocaleDateString()}
                    </div>
                    <div className="flex items-center gap-2">
                      <Avatar className="h-6 w-6">
                         <AvatarImage src={answer.author.image || ""} />
                         <AvatarFallback>{answer.author.name?.[0]?.toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div>
                        <Link href={`/profile/${answer.authorId}`} className="hover:underline font-semibold text-primary block text-sm leading-none mb-1">
                          {answer.author.name}
                        </Link>
                        <div className="text-[10px] text-muted-foreground font-semibold leading-none">Rep: {answer.author.reputation}</div>
                      </div>
                    </div>
                  </div>
                </div>

                <CommentSection comments={answer.comments} answerId={answer.id} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-muted/10 p-6 rounded-lg border border-border">
         <h3 className="text-xl font-bold mb-4">Your Answer</h3>
         {currentUserId ? (
          <form action={formAction} className="space-y-4">
            <input type="hidden" name="postId" value={postId} />
            <input type="hidden" name="body" value={body} />
            <TiptapEditor content={body} onChange={setBody} />
            {state?.error && <p className="text-red-500 text-sm">{state.error}</p>}
            <Button type="submit" disabled={isPending || !body}>
              {isPending ? "Posting..." : "Post Your Answer"}
            </Button>
          </form>
         ) : (
           <div className="text-muted-foreground">
             Please <Link href="/api/auth/signin" className="text-primary hover:underline">log in</Link> to answer this question.
           </div>
         )}
      </div>
    </div>
  );
}

function EditAnswerForm({ answer, onCancel }: { answer: any, onCancel: () => void }) {
  const customAction = updateAnswerAction.bind(null, answer.id);
  const [state, formAction, isPending] = useActionState(customAction, undefined);
  const [body, setBody] = useState(answer.body);

  return (
    <form action={formAction} className="space-y-4 mb-4 border border-primary/20 p-4 rounded-md bg-muted/10">
      <div className="flex justify-between items-center mb-2">
        <h4 className="font-semibold text-sm">Edit Answer</h4>
        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onCancel} type="button">
          <X className="h-4 w-4" />
        </Button>
      </div>
      <input type="hidden" name="body" value={body} />
      <TiptapEditor content={body} onChange={setBody} />
      {state?.error && <p className="text-red-500 text-sm">{state.error}</p>}
      <div className="flex justify-end gap-2">
        <Button variant="outline" size="sm" onClick={onCancel} type="button" disabled={isPending}>Cancel</Button>
        <Button size="sm" type="submit" disabled={isPending || !body}>
          {isPending ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}
