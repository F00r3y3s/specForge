import { serve } from "inngest/next";
import { inngest } from "@/lib/inngest/client";
// @ts-ignore
import { embedPost, enrichPost, auditLog, evaluateBadge, aggregateArticles, aiSummarizeArticles } from "@/lib/inngest/functions";

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [embedPost, enrichPost, auditLog, evaluateBadge, aggregateArticles, aiSummarizeArticles],
});
