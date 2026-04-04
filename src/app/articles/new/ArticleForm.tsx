"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import dynamic from "next/dynamic";
import { createCommunityArticleAction } from "@/app/actions/article";

const TiptapEditor = dynamic(() => import("@/components/editor/Tiptap").then((m) => m.TiptapEditor), { ssr: false });

export function ArticleForm({ categories }: { categories: any[] }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (formData: FormData) => {
    setLoading(true);
    const res = await createCommunityArticleAction(null, formData);
    if (res.error) {
       alert(res.error);
       setLoading(false);
    } else {
       router.push("/articles");
       router.refresh();
    }
  };

  return (
    <form action={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <label className="font-semibold text-sm">Title</label>
        <Input name="title" required placeholder="How AI is transforming drilling..." className="text-lg py-6" />
      </div>

      <div className="space-y-2">
        <label className="font-semibold text-sm">Category</label>
        <select name="categoryId" className="w-full h-10 border border-input rounded-md px-3 bg-background" required>
          <option value="">Select a Category</option>
          {categories.map((c: any) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <label className="font-semibold text-sm">Short Excerpt (Optional)</label>
        <textarea name="excerpt" className="w-full p-3 border border-input rounded-md bg-background" rows={3} placeholder="A 2-3 sentence summary..." />
      </div>

      <div className="space-y-2">
        <label className="font-semibold text-sm">Article Body</label>
        <div className="border border-input rounded-md min-h-[400px]">
          <TiptapEditor 
            content="" 
            onChange={(html) => {
              const input = document.getElementById("article-body") as HTMLInputElement;
              if (input) input.value = html;
            }} 
          />
        </div>
        <input type="hidden" name="body" id="article-body" required />
      </div>

      <Button type="submit" size="lg" disabled={loading} className="w-full sm:w-auto">
        {loading ? "Publishing..." : "Publish Article"}
      </Button>
    </form>
  );
}
