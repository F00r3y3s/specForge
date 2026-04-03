"use client";

import { useEffect, useState, useCallback } from "react";
import { AlertCircle, X } from "lucide-react";
import Link from "next/link";

interface SimilarPost {
  id: string;
  title: string;
  score: string;
  url: string;
}

export function DuplicateDetector({ title, body }: { title: string; body: string }) {
  const [similar, setSimilar] = useState<SimilarPost[]>([]);
  const [dismissed, setDismissed] = useState(false);
  const [isChecking, setIsChecking] = useState(false);

  const check = useCallback(async () => {
    const text = `${title}\n\n${body.replace(/<[^>]*>/g, "")}`.trim();
    if (text.length < 50) { setSimilar([]); return; }

    setIsChecking(true);
    try {
      const res = await fetch("/api/ai/similar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (res.ok) setSimilar(await res.json());
    } catch {}
    finally { setIsChecking(false); }
  }, [title, body]);

  useEffect(() => {
    setDismissed(false);
    const timer = setTimeout(check, 800);
    return () => clearTimeout(timer);
  }, [check]);

  if (dismissed || similar.length === 0) return null;

  return (
    <div className="border border-amber-400/50 bg-amber-50 dark:bg-amber-950/20 rounded-lg p-4 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          <span className="text-sm font-semibold">Similar questions already exist</span>
        </div>
        <button onClick={() => setDismissed(true)} className="text-muted-foreground hover:text-foreground">
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="space-y-2">
        {similar.map((p) => (
          <Link
            key={p.id}
            href={p.url}
            target="_blank"
            className="flex items-center justify-between gap-2 text-sm p-2 rounded border border-border hover:bg-muted transition-colors"
          >
            <span className="truncate text-blue-600 dark:text-blue-400 hover:underline">{p.title}</span>
            <span className="text-[10px] text-muted-foreground flex-shrink-0 bg-muted rounded px-1 py-0.5">
              {Math.round(Number(p.score) * 100)}% match
            </span>
          </Link>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        Check if your question is already answered before posting. You can still proceed if yours is different.
      </p>
    </div>
  );
}
