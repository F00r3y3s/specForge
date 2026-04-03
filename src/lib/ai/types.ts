/**
 * AI Provider Abstraction Layer — T6
 *
 * All business logic must use this interface.
 * Swap AI_PROVIDER env to change provider without touching call sites.
 */

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface AIProvider {
  /** Generate a text embedding vector */
  embed(text: string): Promise<number[]>;

  /** Generate a full (non-streaming) completion */
  complete(messages: ChatMessage[], opts?: { temperature?: number; maxTokens?: number }): Promise<string>;

  /** Stream a chat response — returns a ReadableStream of text chunks */
  stream(messages: ChatMessage[], opts?: { temperature?: number; maxTokens?: number }): Promise<ReadableStream<Uint8Array>>;
}
