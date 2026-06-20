"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Sparkles, Loader2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api/client";

interface Message {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  createdAt: string;
}

interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  _count: { messages: number };
}

interface AIAssistantChatProps {
  courseId: string;
  compact?: boolean;
}

export function AIAssistantChat({ courseId, compact }: AIAssistantChatProps) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    loadConversations();
  }, [courseId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const loadConversations = async () => {
    try {
      const data = await api.get<Conversation[]>(
        `/ai-assistant/conversations?courseId=${courseId}`,
      );
      setConversations(data);
      if (data.length > 0 && !activeConversation) {
        selectConversation(data[0].id);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  const selectConversation = async (id: string) => {
    setActiveConversation(id);
    try {
      const data = await api.get<Conversation>(`/ai-assistant/conversations/${id}`);
      setMessages(data.messages);
    } catch {
      // ignore
    }
  };

  const createNewConversation = async () => {
    try {
      const conv = await api.post<Conversation>("/ai-assistant/conversations", {
        courseId,
        title: `Chat ${conversations.length + 1}`,
      });
      setConversations((prev) => [conv, ...prev]);
      setActiveConversation(conv.id);
      setMessages([]);
    } catch {
      // ignore
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || !activeConversation || streaming) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setStreaming(true);

    // Placeholder for assistant
    const assistantMsg: Message = {
      id: `stream-${Date.now()}`,
      role: "assistant",
      content: "",
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, assistantMsg]);

    abortRef.current = new AbortController();

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/ai-assistant/conversations/${activeConversation}/messages`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: userMsg.content }),
          credentials: "include",
          signal: abortRef.current.signal,
        },
      );

      if (!res.ok) throw new Error("Stream failed");

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();

      if (reader) {
        let accumulated = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          accumulated += decoder.decode(value, { stream: true });
          setMessages((prev) => {
            const updated = [...prev];
            const last = updated[updated.length - 1];
            if (last?.role === "assistant") {
              last.content = accumulated;
            }
            return updated;
          });
        }
      }
    } catch {
      setMessages((prev) => {
        const updated = [...prev];
        const last = updated[updated.length - 1];
        if (last?.role === "assistant") {
          last.content = "Sorry, I encountered an error. Please try again.";
        }
        return updated;
      });
    } finally {
      setStreaming(false);
    }
  };

  const deleteConversation = async (id: string) => {
    try {
      await api.delete(`/ai-assistant/conversations/${id}`);
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (activeConversation === id) {
        const next = conversations.find((c) => c.id !== id);
        if (next) {
          selectConversation(next.id);
        } else {
          setActiveConversation(null);
          setMessages([]);
        }
      }
    } catch {
      // ignore
    }
  };

  return (
    <div className={cn("flex h-full", compact ? "flex-col" : "flex-row")}>
      {/* Conversation sidebar */}
      {!compact && (
        <div className="w-64 shrink-0 border-r border-border p-2">
          <Button
            variant="outline"
            size="sm"
            className="w-full justify-start gap-2 mb-2"
            onClick={createNewConversation}
          >
            <Plus className="h-4 w-4" />
            New Chat
          </Button>
          <ScrollArea className="h-[calc(100%-48px)]">
            {conversations.map((conv) => (
              <div
                key={conv.id}
                className={cn(
                  "flex items-center justify-between rounded-lg px-3 py-2 text-sm cursor-pointer transition",
                  activeConversation === conv.id
                    ? "bg-primary/10 text-primary"
                    : "hover:bg-accent/50",
                )}
                onClick={() => selectConversation(conv.id)}
              >
                <span className="truncate">{conv.title}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteConversation(conv.id);
                  }}
                  className="opacity-0 hover:opacity-100 transition"
                >
                  <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                </button>
              </div>
            ))}
          </ScrollArea>
        </div>
      )}

      {/* Chat area */}
      <div className="flex flex-1 flex-col">
        {!activeConversation ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
              <Bot className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold">AI Learning Assistant</h3>
            <p className="max-w-md text-center text-sm text-muted-foreground">
              Ask questions about this course, request summaries, or get help
              understanding concepts.
            </p>
            <Button onClick={createNewConversation} variant="gradient">
              <Sparkles className="mr-2 h-4 w-4" />
              Start a conversation
            </Button>
          </div>
        ) : (
          <>
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4 max-w-3xl mx-auto">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      "flex gap-3",
                      msg.role === "user" ? "justify-end" : "justify-start",
                    )}
                  >
                    {msg.role !== "user" && (
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                        <Bot className="h-4 w-4 text-primary" />
                      </div>
                    )}
                    <div
                      className={cn(
                        "rounded-2xl px-4 py-2.5 max-w-[80%]",
                        msg.role === "user"
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted",
                      )}
                    >
                      <p className="whitespace-pre-wrap text-sm leading-relaxed">
                        {msg.content || (msg.role === "assistant" && streaming ? (
                          <span className="inline-flex gap-1">
                            <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground" />
                            <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:0.1s]" />
                            <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:0.2s]" />
                          </span>
                        ) : null)}
                      </p>
                    </div>
                    {msg.role === "user" && (
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary">
                        <User className="h-4 w-4 text-primary-foreground" />
                      </div>
                    )}
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>

            <div className="border-t border-border p-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage();
                }}
                className="flex gap-2 max-w-3xl mx-auto"
              >
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask a question about this course..."
                  className="rounded-xl"
                  disabled={streaming}
                />
                <Button
                  type="submit"
                  size="icon"
                  className="rounded-xl shrink-0"
                  disabled={!input.trim() || streaming}
                >
                  {streaming ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </Button>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
