import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useRescue } from "@/lib/rescue-store";
import { cn } from "@/lib/utils";

/** Lightweight mock chat between customer and helper (local state only). */
export function HelperChat({
  open,
  onOpenChange,
  requestId,
  helperName,
  sender = "customer",
  title,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  requestId: string;
  helperName: string;
  /** Who is typing — lets the helper app reuse the same chat UI. */
  sender?: "customer" | "helper";
  title?: string;
}) {
  const reduce = useReducedMotion();
  const { messagesFor, sendMessage } = useRescue();
  const [draft, setDraft] = useState("");
  const messages = messagesFor(requestId);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length, open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-3xl">
        <DialogHeader>
          <DialogTitle>{title ?? `Chat with ${helperName}`}</DialogTitle>
          <DialogDescription>Messages are simulated for this demo.</DialogDescription>
        </DialogHeader>

        <div className="max-h-72 space-y-2 overflow-y-auto rounded-2xl bg-secondary/60 p-3">
          <AnimatePresence initial={false}>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={reduce ? false : { opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.22 }}
                className={cn("flex", message.from === "customer" ? "justify-end" : "justify-start")}
              >
                <p
                  className={cn(
                    "max-w-[80%] rounded-2xl px-3 py-2 text-sm shadow-card",
                    message.from === "customer"
                      ? "gradient-accent text-accent-foreground"
                      : "bg-card text-card-foreground",
                  )}
                >
                  {message.text}
                </p>
              </motion.div>
            ))}
          </AnimatePresence>
          {messages.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Say hello — {helperName} will reply here.
            </p>
          ) : null}
          <div ref={endRef} />
        </div>

        <form
          className="flex items-center gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            sendMessage(requestId, draft, sender);
            setDraft("");
          }}
        >
          <Input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Type a message…"
            aria-label="Message"
            className="h-12 rounded-2xl"
          />
          <Button
            type="submit"
            disabled={!draft.trim()}
            className="gradient-accent h-12 rounded-2xl px-4 font-bold text-accent-foreground shadow-glow"
          >
            <Send className="size-4" aria-hidden="true" />
            Send
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
