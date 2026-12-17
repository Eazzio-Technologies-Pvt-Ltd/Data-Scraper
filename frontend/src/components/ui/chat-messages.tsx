"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Send, RotateCcw, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ChatMessage {
  id: string;
  sender: "user" | "assistant";
  content: string;
  timestamp?: string;
}

export interface ChatMessagesProps {
  messages?: ChatMessage[];
  autoPlay?: boolean;
  autoPlayDelay?: number;
  typingDuration?: number;
  showReplay?: boolean;
  interactive?: boolean;
  onSendMessage?: (message: string, history: ChatMessage[]) => Promise<string>;
  title?: string;
  subtitle?: string;
  placeholder?: string;
  className?: string;
}

const DEFAULT_MESSAGES: ChatMessage[] = [
  {
    id: "1",
    sender: "assistant",
    content:
      "Hello! I'm your Nexus AI assistant. How can I help you build something amazing today?",
  },
  {
    id: "2",
    sender: "user",
    content: "I want to create a beautiful landing page for my SaaS product.",
  },
  {
    id: "3",
    sender: "assistant",
    content:
      "Great choice! Nexus UI has everything you need — animated components, premium styling, and easy integration. What feature would you like to showcase first?",
  },
  {
    id: "4",
    sender: "user",
    content:
      "I need something that will impress investors during pitch meetings.",
  },
  {
    id: "5",
    sender: "assistant",
    content:
      "Perfect. I'd recommend our Hero Aurora Spotlight combined with the Cinematic Logo Cloud. They create a stunning first impression that showcases both innovation and credibility.",
  },
  { id: "6", sender: "user", content: "Can I see how they look together?" },
  {
    id: "7",
    sender: "assistant",
    content:
      "Absolutely. Click any component in the sidebar to preview it live, then copy the code directly into your project. No complex setup required.",
  },
];

function TypingIndicator({ className }: { className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className={cn(
        "inline-flex items-center gap-1 rounded-2xl rounded-tl-sm border border-blue-200/70 bg-white px-4 py-3 shadow-[0_2px_10px_-2px_rgba(15,23,42,0.08)]",
        className,
      )}
    >
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="h-2 w-2 rounded-full bg-[#1A56DB]/75"
          animate={{ opacity: [0.35, 1, 0.35], y: [0, -4, 0] }}
          transition={{
            duration: 0.8,
            repeat: Infinity,
            delay: i * 0.15,
            ease: "easeInOut",
          }}
        />
      ))}
    </motion.div>
  );
}

function MessageBubble({
  message,
  isLast,
}: {
  message: ChatMessage;
  isLast?: boolean;
}) {
  const isUser = message.sender === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.96, x: isUser ? 20 : -20 }}
      animate={{ opacity: 1, y: 0, scale: 1, x: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className={cn("flex w-full", isUser ? "justify-end" : "justify-start")}
    >
      <div className={cn("flex items-end gap-2", isUser && "flex-row-reverse")}>
        {!isUser && (
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-blue-200 bg-white text-[#1A56DB] shadow-xs">
            <Sparkles className="size-3.5" />
          </div>
        )}
        <motion.div
          layout
          className={cn(
            "max-w-[78%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed",
            isUser
              ? "rounded-tr-sm bg-gradient-to-br from-[#1A56DB] to-[#1E40AF] text-white shadow-[0_6px_16px_-4px_rgba(26,86,219,0.4)]"
              : "rounded-tl-sm border border-blue-200/70 bg-white text-[#0F172A] shadow-[0_2px_10px_-2px_rgba(15,23,42,0.08)]",
          )}
          whileHover={{ scale: 1.01, y: -1 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        >
          {message.content}
        </motion.div>
      </div>
    </motion.div>
  );
}

export function ChatMessages({
  messages = DEFAULT_MESSAGES,
  autoPlay = true,
  autoPlayDelay = 1800,
  typingDuration = 1400,
  showReplay = true,
  interactive = false,
  onSendMessage,
  title = "Nexus AI",
  subtitle = "Always here to help",
  placeholder = "Ask Nexus AI...",
  className,
}: ChatMessagesProps) {
  const [visibleCount, setVisibleCount] = useState(
    autoPlay ? 0 : messages.length,
  );
  const [isTyping, setIsTyping] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(messages);
  const scrollRef = useRef<HTMLDivElement>(null);
  const isAutoPlaying = useRef(false);

  const scrollToBottom = useCallback(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, []);

  const revealNext = useCallback(
    async (index: number, sourceMessages: ChatMessage[]) => {
      if (index >= sourceMessages.length) {
        isAutoPlaying.current = false;
        return;
      }

      const message = sourceMessages[index];

      if (message.sender === "assistant") {
        setIsTyping(true);
        await new Promise((r) => setTimeout(r, typingDuration));
        setIsTyping(false);
      }

      setVisibleCount(index + 1);
      await new Promise((r) => setTimeout(r, 100));
      scrollToBottom();

      await new Promise((r) =>
        setTimeout(
          r,
          autoPlayDelay -
            (message.sender === "assistant" ? typingDuration : 0) -
            100,
        ),
      );

      if (isAutoPlaying.current) {
        revealNext(index + 1, sourceMessages);
      }
    },
    [autoPlayDelay, typingDuration, scrollToBottom],
  );

  const replay = useCallback(() => {
    setVisibleCount(0);
    setChatMessages(messages);
    isAutoPlaying.current = true;
    setTimeout(() => revealNext(0, messages), 100);
  }, [messages, revealNext]);

  useEffect(() => {
    setChatMessages(messages);
    if (autoPlay) {
      setVisibleCount(0);
      isAutoPlaying.current = true;
      const timer = setTimeout(() => revealNext(0, messages), 500);
      return () => {
        clearTimeout(timer);
        isAutoPlaying.current = false;
      };
    } else {
      setVisibleCount(messages.length);
    }
  }, [messages, autoPlay, revealNext]);

  useEffect(() => {
    scrollToBottom();
  }, [visibleCount, isTyping, scrollToBottom]);

  const handleSend = useCallback(async () => {
    const trimmed = inputValue.trim();
    if (!trimmed || !interactive || isSending) return;

    const newMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      content: trimmed,
    };

    const nextMessages = [...chatMessages, newMessage];
    setChatMessages(nextMessages);
    setInputValue("");
    setVisibleCount(nextMessages.length);

    if (onSendMessage) {
      setIsSending(true);
      setIsTyping(true);
      try {
        const replyText = await onSendMessage(trimmed, nextMessages);
        const assistantReply: ChatMessage = {
          id: `assistant-${Date.now()}`,
          sender: "assistant",
          content: replyText,
        };
        setChatMessages((prev) => {
          const updated = [...prev, assistantReply];
          setVisibleCount(updated.length);
          return updated;
        });
      } catch (err) {
        console.error("[ChatMessages] Failed to send message:", err);
        const errorReply: ChatMessage = {
          id: `assistant-error-${Date.now()}`,
          sender: "assistant",
          content:
            "Sorry, I couldn't get a response from the AI backend. Please verify the backend is running and try again.",
        };
        setChatMessages((prev) => {
          const updated = [...prev, errorReply];
          setVisibleCount(updated.length);
          return updated;
        });
      } finally {
        setIsTyping(false);
        setIsSending(false);
      }
      return;
    }

    setTimeout(() => {
      const assistantReply: ChatMessage = {
        id: `assistant-${Date.now()}`,
        sender: "assistant",
        content:
          "That's a great question! Let me help you explore the best options for your use case.",
      };
      setChatMessages((prev) => {
        const updated = [...prev, assistantReply];
        setVisibleCount(updated.length);
        return updated;
      });
    }, typingDuration + 500);
  }, [inputValue, interactive, isSending, chatMessages, onSendMessage, typingDuration]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div
      className={cn(
        "relative flex flex-col overflow-hidden rounded-2xl border border-blue-200/90 bg-[#EDF2FC] shadow-[0_24px_64px_-12px_rgba(15,23,42,0.28),0_8px_24px_-4px_rgba(26,86,219,0.14)] ring-1 ring-slate-900/5",
        className,
      )}
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-blue-700/20 bg-gradient-to-r from-[#1A56DB] via-[#1D4ED8] to-[#1E40AF] px-4 py-3 text-white">
        <div className="flex items-center gap-2.5">
          <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 text-white ring-1 ring-white/25 backdrop-blur-xs">
            <Sparkles className="size-4" />
            <span
              className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#1A56DB] bg-emerald-400"
              aria-hidden="true"
            />
          </div>
          <div>
            <h3
              className="text-[15px] font-medium leading-tight tracking-tight text-white"
              style={{ fontFamily: "'Fraunces', serif" }}
            >
              {title === "BizScraper AI" ? (
                <>
                  Biz<span className="text-blue-200">Scraper</span> AI
                </>
              ) : (
                title
              )}
            </h3>
            <p
              className="text-[10px] font-semibold uppercase tracking-wider text-blue-100/80"
              style={{ fontFamily: "'JetBrains Mono', monospace" }}
            >
              {subtitle}
            </p>
          </div>
        </div>
        {showReplay && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={replay}
            aria-label="Replay conversation"
            className="flex items-center gap-1.5 rounded-[6px] border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/20"
          >
            <RotateCcw className="size-3.5" />
            Replay
          </motion.button>
        )}
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        role="log"
        aria-label="Chat messages"
        aria-live="polite"
        className="flex-1 space-y-3 overflow-y-auto bg-gradient-to-b from-[#EEF4FF] via-[#E8EFFD] to-[#E2E9F7] p-4"
        style={{
          backgroundImage:
            "radial-gradient(rgba(26, 86, 219, 0.11) 1px, transparent 1px), linear-gradient(to bottom, #EEF4FF, #E8EFFD, #E2E9F7)",
          backgroundSize: "16px 16px, 100% 100%",
        }}
      >
        {chatMessages.slice(0, visibleCount).map((message, i) => (
          <MessageBubble
            key={message.id}
            message={message}
            isLast={i === visibleCount - 1}
          />
        ))}

        <AnimatePresence>{isTyping && <TypingIndicator />}</AnimatePresence>
      </div>

      {/* Input */}
      <div className="border-t border-blue-200/80 bg-[#E6EEFC] p-3">
        <div className="flex items-center gap-2 rounded-[10px] border border-blue-200/90 bg-white px-3.5 py-2 shadow-xs transition-all focus-within:border-[#1A56DB] focus-within:ring-[3px] focus-within:ring-[#1A56DB]/15">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={!interactive}
            placeholder={
              interactive
                ? placeholder
                : "Demo mode - replay to watch again"
            }
            aria-label={
              interactive ? "Type your message" : "Chat input (demo mode)"
            }
            className="flex-1 bg-transparent text-[13px] text-[#0F172A] outline-none placeholder:text-slate-400 disabled:cursor-not-allowed"
          />
          <motion.button
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            onClick={handleSend}
            disabled={!interactive || isSending || !inputValue.trim()}
            aria-label="Send message"
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-[7px] transition-colors cursor-pointer disabled:cursor-not-allowed",
              interactive && !isSending && inputValue.trim()
                ? "bg-[#1A56DB] text-white hover:bg-[#1E40AF] shadow-xs"
                : "bg-slate-100 text-slate-400",
            )}
          >
            <Send className="size-4" />
          </motion.button>
        </div>
      </div>
    </div>
  );
}

export default ChatMessages;
