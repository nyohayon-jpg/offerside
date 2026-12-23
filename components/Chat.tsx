"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { MessageCircle, SendHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSignedIn } from "@/hooks/useSignedIn";
import { callFunction } from "@/lib/supabase";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const IDEAS = [
  "What happens if the scholarship isn't renewed?",
  "What should I ask the coach first?",
  "Write a short email to the coach with my questions.",
];

// The chat window in the corner. It knows the player's own offers. The conversation
// lives only in this page: reloading clears it, and we never save it.
export function Chat() {
  const isSignedIn = useSignedIn();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [isWaiting, setIsWaiting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  // Keep the newest message in view.
  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [messages, isWaiting, error]);

  // Ready to type when the chat opens and after each answer.
  useEffect(() => {
    if (isOpen && !isWaiting) input.current?.focus();
  }, [isOpen, isWaiting]);

  // Someone else may sign in on this computer: forget the conversation.
  useEffect(() => {
    if (isSignedIn === false) {
      setMessages([]);
      setIsOpen(false);
    }
  }, [isSignedIn]);

  if (!isSignedIn) return null;

  const send = async (question: string) => {
    if (!question.trim() || isWaiting) return;
    const next: Message[] = [...messages, { role: "user", content: question.trim() }];
    setMessages(next);
    setText("");
    setError(null);
    setIsWaiting(true);
    try {
      const offerId =
        pathname === "/offer"
          ? new URLSearchParams(window.location.search).get("id")
          : null;
      const { answer } = await callFunction<{ answer: string }>("chat", {
        messages: next,
        offer_id: offerId,
      });
      setMessages([...next, { role: "assistant", content: answer }]);
    } catch (error: any) {
      // Take the question back, so that the user can send it again.
      setMessages(messages);
      setText(question);
      setError(error.message);
    } finally {
      setIsWaiting(false);
    }
  };

  if (!isOpen) {
    return (
      <Button
        size="lg"
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 z-40 rounded-full border-2 border-white shadow-lg sm:bottom-6 sm:right-6"
      >
        <MessageCircle />
        <span>
          Ask<span className="hidden sm:inline"> about your offer</span>
        </span>
      </Button>
    );
  }

  return (
    <section
      aria-label="Chat"
      onKeyDown={(e) => e.key === "Escape" && setIsOpen(false)}
      className="fixed inset-x-2 bottom-2 z-40 flex h-[min(36rem,calc(100dvh-5rem))] flex-col overflow-hidden rounded-2xl border bg-white shadow-2xl sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-96"
    >
      <div className="flex items-center justify-between bg-pitch-900 px-4 py-3 text-white">
        <h2 className="font-bold">Ask about your offer</h2>
        <button
          onClick={() => setIsOpen(false)}
          aria-label="Close chat"
          className="rounded p-1 hover:bg-white/15"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="flex-grow space-y-3 overflow-y-auto p-4 text-sm" role="log">
        {messages.length === 0 && (
          <>
            <p>
              Ask in your own language. The answers use your offers and the numbers you
              checked.
            </p>
            <div className="space-y-2 pt-1">
              {IDEAS.map((idea) => (
                <button
                  key={idea}
                  onClick={() => send(idea)}
                  disabled={isWaiting}
                  className="block w-full rounded-lg border px-3 py-2 text-left font-medium hover:border-pitch-600 hover:bg-pitch-50"
                >
                  {idea}
                </button>
              ))}
            </div>
          </>
        )}
        {messages.map((message, i) => (
          // dir="auto" shows Hebrew and Arabic from right to left.
          <p
            key={i}
            dir="auto"
            className={`w-fit max-w-[88%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 ${
              message.role === "user" ? "ml-auto bg-pitch-900 text-white" : "bg-pitch-50"
            }`}
          >
            {message.content}
          </p>
        ))}
        {isWaiting && (
          <p className="animate-pulse text-muted-foreground">Writing an answer</p>
        )}
        {error && (
          <p role="alert" className="text-red-700">
            {error}
          </p>
        )}
        <div ref={end} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(text);
        }}
        className="border-t p-3"
      >
        <div className="flex gap-2">
          <Input
            ref={input}
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={1000}
            aria-label="Your question"
            placeholder="Your question"
          />
          <Button
            type="submit"
            size="icon"
            aria-label="Send"
            disabled={isWaiting || !text.trim()}
          >
            <SendHorizontal />
          </Button>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          AI can make mistakes. Your question and offer details go to OpenAI.
        </p>
      </form>
    </section>
  );
}
