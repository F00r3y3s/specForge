/**
 * RAG Pipeline — T6
 *
 * Flow: query → embed → pgvector similarity search → build context → LLM call → response + citations
 */
import { prisma } from "@/lib/db/prisma";
import { ai } from "./provider";
import type { ChatMessage } from "./types";
import DOMPurify from "isomorphic-dompurify";

export interface Citation {
  id: string;
  title: string;
  url: string;
}

export interface RAGResult {
  answer: string;
  citations: Citation[];
}

const SYSTEM_PROMPT = `You are PetroBot, a specialized AI assistant for the PetroHub platform — a knowledge-sharing community for the Gas & Petroleum industry.

You answer questions using context retrieved from PetroHub's community posts. Follow these rules strictly:

1. Only use information from the provided context to answer.
2. If the context doesn't contain relevant information, say "I don't have enough information in the community knowledge base to answer this confidently."
3. Always cite the specific posts you drew from using [Post N] notation where N corresponds to the citation index.
4. Be precise and technical — your audience are petroleum engineers and industry professionals.
5. Format your answers using markdown for clarity.
6. Keep answers concise unless depth is clearly needed.`;

export async function runRAG(
  query: string,
  conversationHistory: ChatMessage[] = [],
  opts: { topK?: number } = {}
): Promise<RAGResult> {
  const topK = opts.topK ?? 5;

  // Step 1: Embed the query
  const queryEmbedding = await ai.embed(query);
  const vectorStr = `[${queryEmbedding.join(",")}]`;

  // Step 2: pgvector similarity search
  type RawPost = { id: string; score: number };
  let relevantPostIds: string[] = [];

  try {
    const rawResults = await prisma.$queryRawUnsafe<RawPost[]>(`
      SELECT id, (1 - (embedding <=> $1::vector)) as score
      FROM "Post"
      WHERE embedding IS NOT NULL
      ORDER BY embedding <=> $1::vector
      LIMIT $2
    `, vectorStr, topK);
    relevantPostIds = rawResults.filter(r => r.score > 0.3).map(r => r.id);
  } catch (e) {
    console.error("pgvector search failed:", e);
  }

  // Step 3: Fetch full post content
  const posts = await prisma.post.findMany({
    where: { id: { in: relevantPostIds } },
    include: {
      author: { select: { name: true } },
      answers: {
        where: { isAccepted: true },
        take: 1,
      },
    },
    take: topK,
  });

  // Step 4: Build context string
  const citations: Citation[] = [];
  const contextBlocks: string[] = [];

  posts.forEach((post, idx) => {
    const n = idx + 1;
    const cleanBody = DOMPurify.sanitize(post.body, { ALLOWED_TAGS: [] }).slice(0, 800);
    const acceptedAnswer = post.answers[0];
    const cleanAnswer = acceptedAnswer
      ? DOMPurify.sanitize(acceptedAnswer.body, { ALLOWED_TAGS: [] }).slice(0, 600)
      : null;

    citations.push({
      id: post.id,
      title: post.title,
      url: `/posts/${post.id}`,
    });

    contextBlocks.push(`
[Post ${n}] "${post.title}"
Author: ${post.author.name}
Content: ${cleanBody}${cleanAnswer ? `\nAccepted Answer: ${cleanAnswer}` : ""}
`.trim());
  });

  const hasContext = contextBlocks.length > 0;

  // Step 5: Build messages
  const messages: ChatMessage[] = [
    { role: "system", content: SYSTEM_PROMPT },
    ...(hasContext
      ? [{
          role: "user" as const,
          content: `Here is relevant context from PetroHub community posts:\n\n${contextBlocks.join("\n\n---\n\n")}`,
        }]
      : []),
    ...conversationHistory,
    { role: "user", content: query },
  ];

  // Step 6: LLM call
  const answer = await ai.complete(messages, { temperature: 0.5, maxTokens: 1500 });

  return { answer, citations: hasContext ? citations : [] };
}

export async function streamRAG(
  query: string,
  conversationHistory: ChatMessage[] = [],
  opts: { topK?: number } = {}
): Promise<{ stream: ReadableStream<Uint8Array>; citations: Citation[] }> {
  const topK = opts.topK ?? 5;

  // Embed + retrieve
  const queryEmbedding = await ai.embed(query);
  const vectorStr = `[${queryEmbedding.join(",")}]`;

  type RawPost = { id: string; score: number };
  let relevantPostIds: string[] = [];

  try {
    const rawResults = await prisma.$queryRawUnsafe<RawPost[]>(`
      SELECT id, (1 - (embedding <=> $1::vector)) as score
      FROM "Post"
      WHERE embedding IS NOT NULL
      ORDER BY embedding <=> $1::vector
      LIMIT $2
    `, vectorStr, topK);
    relevantPostIds = rawResults.filter(r => r.score > 0.3).map(r => r.id);
  } catch (e) {
    console.error("pgvector search failed in streamRAG:", e);
  }

  const posts = await prisma.post.findMany({
    where: { id: { in: relevantPostIds } },
    include: {
      author: { select: { name: true } },
      answers: { where: { isAccepted: true }, take: 1 },
    },
    take: topK,
  });

  const citations: Citation[] = [];
  const contextBlocks: string[] = [];

  posts.forEach((post, idx) => {
    const n = idx + 1;
    const cleanBody = DOMPurify.sanitize(post.body, { ALLOWED_TAGS: [] }).slice(0, 800);
    const acceptedAnswer = post.answers[0];
    const cleanAnswer = acceptedAnswer
      ? DOMPurify.sanitize(acceptedAnswer.body, { ALLOWED_TAGS: [] }).slice(0, 600)
      : null;

    citations.push({ id: post.id, title: post.title, url: `/posts/${post.id}` });

    contextBlocks.push(`
[Post ${n}] "${post.title}"
Author: ${post.author.name}
Content: ${cleanBody}${cleanAnswer ? `\nAccepted Answer: ${cleanAnswer}` : ""}
`.trim());
  });

  const hasContext = contextBlocks.length > 0;

  const messages: ChatMessage[] = [
    { role: "system", content: SYSTEM_PROMPT },
    ...(hasContext
      ? [{ role: "user" as const, content: `Context from PetroHub:\n\n${contextBlocks.join("\n\n---\n\n")}` }]
      : []),
    ...conversationHistory,
    { role: "user", content: query },
  ];

  const stream = await ai.stream(messages, { temperature: 0.5, maxTokens: 2000 });

  return { stream, citations };
}
