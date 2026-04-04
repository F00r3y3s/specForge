"use client";

import { useState, useRef, useEffect, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import Link from "next/link";
import {
  Send,
  Bot,
  User,
  Loader2,
  Plus,
  Trash2,
  ExternalLink,
  MessageSquare,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import type { Session } from "next-auth";

interface Citation {
  id: string;
  title: string;
  url: string;
}

interface Message {
  role: "user" | "assistant";
  content: string;
  citations?: Citation[];
  usedWorldKnowledge?: boolean;
}

interface ChatSession {
  id: string;
  title: string;
  updatedAt: string;
  _count?: { messages: number };
}

export function ChatInterface({ session }: { session: Session }) {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [remaining, setRemaining] = useState<number | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const [, startTransition] = useTransition();

  useEffect(() => {
    loadSessions();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function loadSessions() {
    const res = await fetch("/api/ai/sessions");
    if (res.ok) setSessions(await res.json());
  }

  async function createSession() {
    const res = await fetch("/api/ai/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "New conversation" }),
    });
    if (res.ok) {
      const s = await res.json();
      setSessions((prev) => [s, ...prev]);
      setActiveSessionId(s.id);
      setMessages([]);
    }
  }

  async function loadSession(id: string) {
    setActiveSessionId(id);
    const res = await fetch(`/api/ai/sessions/${id}`);
    if (res.ok) {
      const data = await res.json();
      setMessages(
        data.messages.map((m: any) => ({
          role: m.role.toLowerCase() as "user" | "assistant",
          content: m.content,
          citations: m.citations || [],
        }))
      );
    }
  }

  async function deleteSession(id: string) {
    await fetch(`/api/ai/sessions/${id}`, { method: "DELETE" });
    setSessions((prev) => prev.filter((s) => s.id !== id));
    if (activeSessionId === id) {
      setActiveSessionId(null);
      setMessages([]);
    }
  }

  async function send() {
    const query = input.trim();
    if (!query || isStreaming) return;

    // Ensure session exists
    let sessionId = activeSessionId;
    if (!sessionId) {
      const res = await fetch("/api/ai/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: query.slice(0, 60) }),
      });
      if (res.ok) {
        const s = await res.json();
        sessionId = s.id;
        setActiveSessionId(s.id);
        setSessions((prev) => [s, ...prev]);
      }
    }

    const userMsg: Message = { role: "user", content: query };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsStreaming(true);

    // Build message history for context
    const history = [...messages, userMsg].map((m) => ({
      role: m.role,
      content: m.content,
    }));

    // Placeholder for streaming assistant message
    const assistantMsg: Message = { role: "assistant", content: "", citations: [] };
    setMessages((prev) => [...prev, assistantMsg]);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history, sessionId }),
      });

      if (!res.ok) {
        const err = await res.json();
        const errorContent =
          res.status === 429
            ? `⚠️ Rate limit reached. ${err.upgrade ? "Upgrade to Pro for more requests." : "Try again tomorrow."}`
            : `Error: ${err.error}`;
        setMessages((prev) => [
          ...prev.slice(0, -1),
          { role: "assistant", content: errorContent },
        ]);
        return;
      }

      const citationsHeader = res.headers.get("X-Citations");
      const citations: Citation[] = citationsHeader ? JSON.parse(citationsHeader) : [];
      const rem = res.headers.get("X-RateLimit-Remaining");
      if (rem) setRemaining(Number(rem));
      const usedWorldKnowledge = res.headers.get("X-World-Knowledge") === "1";

      let fullText = "";
      const reader = res.body!.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        fullText += decoder.decode(value, { stream: true });
        setMessages((prev) => [
          ...prev.slice(0, -1),
          { role: "assistant", content: fullText, citations, usedWorldKnowledge },
        ]);
      }

      // Persist assistant message
      if (sessionId) {
        fetch(`/api/ai/sessions/${sessionId}/message`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ role: "ASSISTANT", content: fullText }),
        }).catch(() => {});

        // Update session title if first message
        if (messages.length === 0) {
          const newTitle = query.slice(0, 60);
          await fetch(`/api/ai/sessions/${sessionId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title: newTitle }),
          });
          setSessions((prev) =>
            prev.map((s) => (s.id === sessionId ? { ...s, title: newTitle } : s))
          );
        }
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev.slice(0, -1),
        { role: "assistant", content: "Something went wrong. Please try again." },
      ]);
    } finally {
      setIsStreaming(false);
    }
  }

  return (
    <div className="flex h-[calc(100vh-3.5rem)] overflow-hidden">
      {/* Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r border-border bg-muted/20 flex-shrink-0">
        <div className="p-4 border-b border-border">
          <Button onClick={createSession} className="w-full gap-2 gradient-brand text-white border-0">
            <Plus className="h-4 w-4" /> New Chat
          </Button>
        </div>
        <ScrollArea className="flex-1 p-2">
          {sessions.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center p-4">No conversations yet</p>
          ) : (
            sessions.map((s) => (
              <div
                key={s.id}
                className={`group flex items-center gap-2 p-2 rounded-md cursor-pointer mb-1 transition-colors ${
                  activeSessionId === s.id ? "bg-primary/10" : "hover:bg-muted"
                }`}
                onClick={() => loadSession(s.id)}
              >
                <MessageSquare className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                <span className="text-sm truncate flex-1">{s.title}</span>
                <button
                  className="invisible group-hover:visible text-muted-foreground hover:text-destructive"
                  onClick={(e) => { e.stopPropagation(); deleteSession(s.id); }}
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            ))
          )}
        </ScrollArea>
        {remaining !== null && (
          <div className="p-3 border-t border-border">
            <p className="text-xs text-muted-foreground">{remaining} AI requests remaining today</p>
          </div>
        )}
      </aside>

      {/* Main chat area */}
      <div className="flex flex-col flex-1 min-w-0">
        {/* Messages */}
        <ScrollArea className="flex-1 p-4 md:p-6">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center min-h-[400px]">
              <div className="w-16 h-16 rounded-full gradient-brand flex items-center justify-center mb-4">
                <Bot className="h-8 w-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold mb-2">PetroBot</h2>
              <p className="text-muted-foreground max-w-sm">
                Ask me anything about the Gas & Petroleum industry. I'll draw answers from PetroHub's community knowledge base.
              </p>
              <div className="mt-6 flex flex-wrap gap-2 justify-center">
                {[
                  "What causes wellbore instability?",
                  "Explain gas lift optimization",
                  "Best practices for corrosion prevention",
                ].map((q) => (
                  <button
                    key={q}
                    className="text-sm px-3 py-1.5 border rounded-full hover:bg-muted transition-colors text-muted-foreground"
                    onClick={() => { setInput(q); }}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-6 max-w-3xl mx-auto">
              {messages.map((msg, i) => (
                <div key={i} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  {msg.role === "assistant" && (
                    <div className="w-8 h-8 rounded-full gradient-brand flex items-center justify-center flex-shrink-0 mt-1">
                      <Bot className="h-4 w-4 text-white" />
                    </div>
                  )}
                  <div className={`max-w-[80%] flex flex-col gap-2`}>
                    <div className={`rounded-2xl px-4 py-3 ${
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground ml-auto"
                        : "bg-muted"
                    }`}>
                      {msg.role === "assistant" ? (
                        <div className="prose prose-sm dark:prose-invert max-w-none">
                          <ReactMarkdown>{msg.content || "▋"}</ReactMarkdown>
                        </div>
                      ) : (
                        <p className="text-sm">{msg.content}</p>
                      )}
                    </div>
                    {/* World Knowledge Disclaimer Badge */}
                    {msg.usedWorldKnowledge && (
                      <div className="flex items-center gap-1.5 text-[11px] px-2.5 py-1 bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 rounded-full w-fit">
                        <span>⚠️</span>
                        <span className="font-medium">General world knowledge — not from PetroHub community</span>
                      </div>
                    )}
                    {/* Citations */}
                    {msg.citations && msg.citations.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        <span className="text-[10px] text-muted-foreground self-center">Sources:</span>
                        {msg.citations.map((c, ci) => (
                          <Link
                            key={c.id}
                            href={c.url}
                            target="_blank"
                            className="text-[10px] px-2 py-0.5 bg-primary/10 text-primary rounded-full hover:bg-primary/20 transition-colors flex items-center gap-1"
                          >
                            [{ci + 1}] {c.title.slice(0, 30)}… <ExternalLink className="h-2.5 w-2.5" />
                          </Link>
                        ))}
                      </div>
                    )}
                    {/* Streaming indicator */}
                    {isStreaming && i === messages.length - 1 && msg.role === "assistant" && !msg.content && (
                      <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                    )}
                  </div>
                  {msg.role === "user" && (
                    <Avatar className="h-8 w-8 flex-shrink-0 mt-1">
                      <AvatarImage src={session.user?.image || ""} />
                      <AvatarFallback className="text-xs gradient-brand text-white">
                        {session.user?.name?.[0]?.toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}
              <div ref={bottomRef} />
            </div>
          )}
        </ScrollArea>

        {/* Input */}
        <div className="border-t border-border p-4 bg-background/80 backdrop-blur-sm">
          <div className="max-w-3xl mx-auto flex gap-3 items-end">
            <div className="flex-1 relative">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
                placeholder="Ask PetroBot a question…"
                className="pr-12 py-3 h-auto rounded-xl bg-muted border-0 focus-visible:ring-1"
                disabled={isStreaming}
              />
            </div>
            <Button
              onClick={send}
              disabled={isStreaming || !input.trim()}
              className="gradient-brand text-white border-0 h-10 w-10 p-0 rounded-xl"
            >
              {isStreaming ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>
          <p className="text-center text-[10px] text-muted-foreground mt-2">
            PetroBot uses community knowledge. Always verify critical decisions with certified professionals.
          </p>
        </div>
      </div>
    </div>
  );
}
