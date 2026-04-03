"use client";

import { useActionState, useState } from "react";
import { updatePostAction } from "@/app/actions/post";
import dynamic from "next/dynamic";
const TiptapEditor = dynamic(() => import("@/components/editor/Tiptap").then((mod) => mod.TiptapEditor), { ssr: false });
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

export default function EditPostForm({ 
  postId, 
  initialData, 
  categories, 
  tags = [] 
}: { 
  postId: string;
  initialData: any;
  categories: any[];
  tags?: any[];
}) {
  const customAction = updatePostAction.bind(null, postId);
  const [state, formAction, isPending] = useActionState(customAction, undefined);
  
  const [body, setBody] = useState(initialData.body || "");
  const [selectedTags, setSelectedTags] = useState<string[]>(
    initialData.tags?.map((t: any) => t.id) || []
  );

  return (
    <form action={formAction} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input 
          id="title" 
          name="title" 
          required 
          defaultValue={initialData.title}
          placeholder="What are you trying to accomplish?" 
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="type">Post Type</Label>
          <Select name="type" defaultValue={initialData.type}>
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
          <Select name="categoryId" defaultValue={initialData.categoryId} required>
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
        <Label>Tags (Optional)</Label>
        <input type="hidden" name="tags" value={JSON.stringify(selectedTags)} />
        <div className="flex flex-wrap gap-2 mt-2">
          {tags.map((t) => {
            const isSelected = selectedTags.includes(t.id);
            return (
              <Badge 
                key={t.id} 
                variant={isSelected ? "default" : "outline"}
                className={`cursor-pointer ${isSelected ? "" : "hover:bg-muted/50"}`}
                onClick={() => {
                  setSelectedTags(prev => 
                    isSelected ? prev.filter(id => id !== t.id) : [...prev, t.id]
                  );
                }}
              >
                {t.name}
              </Badge>
            )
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
        {isPending ? "Saving..." : "Save Changes"}
      </Button>
    </form>
  );
}
