"use client";

import { Badge } from "@/components/ui/badge";
import { Sparkles, BookOpen, Tags, Lightbulb } from "lucide-react";

interface Enrichment {
  summary: string;
  concepts: string[];
  relatedTopics: string[];
}

export function AIEnrichmentPanel({ enrichment }: { enrichment: string }) {
  let parsed: Enrichment | null = null;

  try {
    // Extract JSON from the LLM response
    const match = enrichment.match(/\{[\s\S]*\}/);
    if (match) parsed = JSON.parse(match[0]);
  } catch {
    return null;
  }

  if (!parsed) return null;

  return (
    <div className="mt-8 border border-primary/20 rounded-xl overflow-hidden bg-gradient-to-br from-primary/5 to-transparent">
      <div className="flex items-center gap-2 px-5 py-3 border-b border-primary/10 bg-primary/5">
        <Sparkles className="h-4 w-4 text-primary" />
        <span className="text-sm font-semibold text-primary">AI Insights</span>
        <Badge variant="outline" className="ml-auto text-[10px] border-primary/30 text-primary/70">
          🤖 AI-Generated
        </Badge>
      </div>

      <div className="p-5 space-y-5">
        {parsed.summary && (
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              <BookOpen className="h-3 w-3" /> Summary
            </div>
            <p className="text-sm leading-relaxed">{parsed.summary}</p>
          </div>
        )}

        {parsed.concepts?.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              <Tags className="h-3 w-3" /> Key Concepts
            </div>
            <div className="flex flex-wrap gap-2">
              {parsed.concepts.map((c) => (
                <Badge key={c} variant="secondary" className="text-xs bg-primary/10 text-primary border-0">
                  {c}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {parsed.relatedTopics?.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              <Lightbulb className="h-3 w-3" /> Explore Further
            </div>
            <div className="flex flex-wrap gap-2">
              {parsed.relatedTopics.map((t) => (
                <a
                  key={t}
                  href={`/search?q=${encodeURIComponent(t)}`}
                  className="text-xs px-2.5 py-1 rounded-full border border-border hover:border-primary/50 hover:bg-primary/5 transition-colors text-muted-foreground hover:text-primary"
                >
                  {t}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
