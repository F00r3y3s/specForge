/**
 * OpenAI provider implementation
 * Uses Vercel AI SDK for streaming + Vercel AI embed()
 */
import { openai } from "@ai-sdk/openai";
import {
  embed as aiEmbed,
  generateText,
  streamText,
} from "ai";
import type { AIProvider, ChatMessage } from "./types";

export const openaiProvider: AIProvider = {
  async embed(text: string): Promise<number[]> {
    const { embedding } = await aiEmbed({
      model: openai.embedding("text-embedding-3-small"),
      value: text,
    });
    return embedding;
  },

  async complete(messages: ChatMessage[], opts = {}): Promise<string> {
    const { text } = await generateText({
      model: openai("gpt-4o-mini"),
      messages: messages.map(m => ({ role: m.role, content: m.content })),
      temperature: (opts as any).temperature ?? 0.7,
      maxOutputTokens: (opts as any).maxTokens ?? 1024,
    });
    return text;
  },

  async stream(messages: ChatMessage[], opts = {}): Promise<ReadableStream<Uint8Array>> {
    const result = streamText({
      model: openai("gpt-4o-mini"),
      messages: messages.map(m => ({ role: m.role, content: m.content })),
      temperature: (opts as any).temperature ?? 0.7,
      maxOutputTokens: (opts as any).maxTokens ?? 2048,
    });

    // Convert Vercel AI SDK stream to a standard ReadableStream<Uint8Array>
    const encoder = new TextEncoder();
    return new ReadableStream({
      async start(controller) {
        for await (const chunk of (await result).textStream) {
          controller.enqueue(encoder.encode(chunk));
        }
        controller.close();
      },
    });
  },
};
