/**
 * Provider factory — selects implementation via AI_PROVIDER env var.
 * Defaults to "openai". Extend with "gemini" | "anthropic" in future tickets.
 */
import type { AIProvider } from "./types";
import { openaiProvider } from "./openai";

function getProvider(): AIProvider {
  const provider = process.env.AI_PROVIDER ?? "openai";
  switch (provider) {
    case "openai":
      return openaiProvider;
    default:
      console.warn(`Unknown AI_PROVIDER "${provider}", falling back to openai`);
      return openaiProvider;
  }
}

export const ai: AIProvider = getProvider();

// Named re-exports for convenience (used in T5 Inngest job)
export async function embed(text: string): Promise<number[]> {
  return ai.embed(text);
}
