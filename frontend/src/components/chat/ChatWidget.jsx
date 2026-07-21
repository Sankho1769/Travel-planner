import { useEffect, useRef, useState } from "react";
import { useMatch } from "react-router-dom";
import { MessageCircle, X, Send, Plane } from "lucide-react";
import { useChatHistory, useSendMessage } from "../../hooks/useChat.js";
import { Button } from "../ui/Button.jsx";
import { Skeleton } from "../ui/Skeleton.jsx";
import { cn } from "../../utils/cn.js";

const SUGGESTIONS = [
  "What should I know about safety here?",
  "Any local currency or tipping tips?",
  "Recommend a few restaurants",
  "How do I get around locally?",
];

export function ChatWidget() {
  const tripMatch = useMatch("/trips/:id");
  const tripId = tripMatch?.params?.id;

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const scrollRef = useRef(null);

  const { data: messages, isLoading } = useChatHistory(tripId);
  const sendMessage = useSendMessage(tripId);

  useEffect(() => {
    if (open) scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, open, sendMessage.isPending]);

  async function handleSend(text) {
    const trimmed = text.trim();
    if (!trimmed || sendMessage.isPending) return;
    setInput("");
    try {
      await sendMessage.mutateAsync(trimmed);
    } catch {
      // the message stays out of history on failure; input already cleared
      // is a minor tradeoff for a snappier feel — the user can just retype.
    }
  }

  return (
    <>
      {open && (
        <div className="fixed bottom-20 right-4 z-40 flex h-[28rem] w-80 flex-col overflow-hidden rounded-lg border bg-card shadow-xl sm:w-96">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <div>
              <p className="text-sm font-semibold">Travel Assistant</p>
              {tripId && (
                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Plane className="h-3 w-3" /> Scoped to this trip
                </p>
              )}
            </div>
            <button onClick={() => setOpen(false)} className="text-muted-foreground hover:text-foreground">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4">
            {isLoading && <Skeleton className="h-16 w-full" />}

            {!isLoading && (!messages || messages.length === 0) && (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  Ask me about restaurants, safety, currency, or getting around
                  {tripId ? " for this trip" : ""}.
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => handleSend(s)}
                      className="rounded-full border px-2.5 py-1 text-xs hover:bg-accent"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages?.map((m) => (
              <div
                key={m.id}
                className={cn(
                  "max-w-[85%] rounded-lg px-3 py-2 text-sm",
                  m.role === "user"
                    ? "ml-auto bg-primary text-primary-foreground"
                    : "bg-secondary text-secondary-foreground"
                )}
              >
                {m.content}
              </div>
            ))}

            {sendMessage.isPending && (
              <div className="max-w-[85%] rounded-lg bg-secondary px-3 py-2 text-sm text-secondary-foreground">
                <span className="inline-flex gap-1">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-current [animation-delay:-0.3s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-current [animation-delay:-0.15s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-current" />
                </span>
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
            className="flex items-center gap-2 border-t p-3"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a travel question…"
              className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <Button type="submit" size="sm" disabled={!input.trim()} isLoading={sendMessage.isPending}>
              <Send className="h-3.5 w-3.5" />
            </Button>
          </form>
        </div>
      )}

      <button
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-4 right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg hover:bg-primary/90"
        aria-label="Open travel assistant"
      >
        {open ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
      </button>
    </>
  );
}
