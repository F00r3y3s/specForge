"use client";

import { useActionState, useState, useEffect, useCallback } from "react";
import { createPostAction } from "@/app/actions/post";
import dynamic from "next/dynamic";
const TiptapEditor = dynamic(() => import("@/components/editor/Tiptap").then((mod) => mod.TiptapEditor), { ssr: false });
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { DuplicateDetector } from "@/components/posts/DuplicateDetector";
import { Sparkles, Loader2 } from "lucide-react";

export default function PostForm({ categories, tags = [] }: { categories: any[], tags?: any[] }) {
  const [state, formAction, isPending] = useActionState(createPostAction, undefined);
  const [body, setBody] = useState("");
  const [title, setTitle] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [aiSuggestedTags, setAiSuggestedTags] = useState<string[]>([]);
  const [isLoadingTags, setIsLoadingTags] = useState(false);

  // AI Tag Suggestions
  const suggestTags = useCallback(async () => {
    const text = `${title}\n\n${body.replace(/<[^>]*>/g, "")}`.trim();
    if (text.length < 80) return;
    setIsLoadingTags(true);
    try {
      const res = await fetch("/api/ai/tag-suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (res.ok) {
        const { suggested } = await res.json();
        setAiSuggestedTags(suggested || []);
      }
    } catch {}
    finally { setIsLoadingTags(false); }
  }, [title, body]);

  useEffect(() => {
    const timer = setTimeout(suggestTags, 1500);
    return () => clearTimeout(timer);
  }, [suggestTags]);

  const allDisplayTags = tags.map((t: any) => ({
    ...t,
    isSuggested: aiSuggestedTags.includes(t.name),
  })).sort((a: any, b: any) => (b.isSuggested ? 1 : 0) - (a.isSuggested ? 1 : 0));

  return (
    <form action={formAction} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          name="title"
          required
          placeholder="What are you trying to accomplish?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>

      {/* Duplicate detection fires when title + body are long enough */}
      <DuplicateDetector title={title} body={body} />

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="type">Post Type</Label>
          <Select name="type" defaultValue="PROBLEM">
            <SelectTrigger>
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="PROBLEM">Problem / Question</SelectItem>
              <SelectItem value="SOLUTION">Solution / Article</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="categoryId">Category</Label>
          <Select name="categoryId" required>
            <SelectTrigger>
              <SelectValue placeholder="Select a category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((c) => (
                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Label>Tags (Optional)</Label>
          {isLoadingTags && <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />}
          {aiSuggestedTags.length > 0 && !isLoadingTags && (
            <span className="flex items-center gap-1 text-[10px] text-primary bg-primary/10 px-2 py-0.5 rounded-full">
              <Sparkles className="h-2.5 w-2.5" /> AI suggestions ready
            </span>
          )}
        </div>
        <input type="hidden" name="tags" value={JSON.stringify(selectedTags)} />
        <div className="flex flex-wrap gap-2 mt-2">
          {allDisplayTags.map((t: any) => {
            const isSelected = selectedTags.includes(t.id);
            return (
              <Badge
                key={t.id}
                variant={isSelected ? "default" : "outline"}
                className={`cursor-pointer transition-all ${
                  isSelected
                    ? ""
                    : t.isSuggested
                    ? "border-primary/50 text-primary hover:bg-primary/10"
                    : "hover:bg-muted/50"
                }`}
                onClick={() => {
                  setSelectedTags(prev =>
                    isSelected ? prev.filter(id => id !== t.id) : [...prev, t.id]
                  );
                }}
              >
                {t.isSuggested && !isSelected && <Sparkles className="h-2.5 w-2.5 mr-1" />}
                {t.name}
              </Badge>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Details</Label>
        <input type="hidden" name="body" value={body} />
        <TiptapEditor content={body} onChange={setBody} />
      </div>

      {state?.error && <p className="text-red-500 text-sm">{state.error}</p>}

      <Button type="submit" disabled={isPending || !body}>
        {isPending ? "Posting..." : "Create Post"}
      </Button>
    </form>
  );
}
