import { useState, useEffect, useMemo, useCallback } from "react";
import { BotMessageSquare, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { ChatMessages } from "@/components/ui/chat-messages";
import { sendChatMessage } from "../services/api";

const BASE = import.meta.env.VITE_API_BASE_URL;

export default function SummaryCard({ keyword, location, results, resetKey, onChatbotClick }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [summary, setSummary] = useState(null);
  const [isChatOpen, setIsChatOpen] = useState(false);

  const resultCount = results?.length ?? 0;

  const initialChatMessages = useMemo(() => {
    const context =
      keyword && location
        ? `the ${resultCount} results for "${keyword}" in ${location}`
        : `${resultCount} scraped business results`;

    return [
      {
        id: "welcome",
        sender: "assistant",
        content: `Hello! I'm your BizScraper AI assistant. Ask me anything about ${context}.`,
      },
    ];
  }, [keyword, location, resultCount]);

  // Reset all state whenever a new search fires (resetKey increments)
  useEffect(() => {
    setIsOpen(false);
    setIsLoading(false);
    setSummary(null);
  }, [resetKey]);

  useEffect(() => {
    if (!isChatOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsChatOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isChatOpen]);

  const handleChatbotToggle = () => {
    setIsChatOpen((prev) => !prev);
    if (onChatbotClick) {
      onChatbotClick();
    }
  };

  const handleSendChatMessage = useCallback(
    async (_userText, history) => {
      const data = await sendChatMessage({
        keyword,
        location,
        results,
        messages: history.map((msg) => ({
          sender: msg.sender,
          content: msg.content,
        })),
      });
      return data.reply;
    },
    [keyword, location, results],
  );

  const handleClick = async () => {
    // Case 1: summary cached, card is open → collapse
    if (summary !== null && isOpen) {
      setIsOpen(false);
      return;
    }

    // Case 2: summary cached, card is closed → expand (no API call)
    if (summary !== null && !isOpen) {
      setIsOpen(true);
      return;
    }

    // Case 3: no cached summary → fetch from backend
    setIsLoading(true);
    try {
      const res = await fetch(`${BASE}/api/ai/summary`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keyword, location, results }),
      });
      const data = await res.json();
      setSummary(data.summary);
      setIsOpen(true);
    } catch (err) {
      console.error("[SummaryCard] Failed to fetch AI summary:", err);
      setSummary(null);
      setIsOpen(false);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mb-4">
      {/* Action row — summary toggle & AI chatbot trigger */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handleClick}
          disabled={isLoading}
          className="flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-70 bg-transparent border-none p-0"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          {isLoading ? (
            <>
              <span
                className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full inline-block animate-spin"
                aria-hidden="true"
              />
              Generating summary...
            </>
          ) : isOpen ? (
            <>
              <span aria-hidden="true">✦</span>
              AI Summary
              <span aria-hidden="true">▲</span>
            </>
          ) : (
            <>
              <span aria-hidden="true">✦</span>
              Generate AI Summary
              <span aria-hidden="true">▼</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleChatbotToggle}
          aria-label="AI Chatbot"
          aria-expanded={isChatOpen}
          title={isChatOpen ? "Close AI Chatbot" : "Open AI Chatbot"}
          className={`inline-flex items-center justify-center w-8 h-8 rounded-[6px] border transition-colors cursor-pointer focus:ring-2 focus:ring-[#EFF6FF] focus:outline-none ${
            isChatOpen
              ? "border-blue-600 bg-blue-600 text-white hover:bg-blue-700"
              : "border-blue-200 bg-blue-50/70 text-blue-600 hover:bg-blue-100 hover:text-blue-800 hover:border-blue-300"
          }`}
        >
          <BotMessageSquare size={17} aria-hidden="true" />
        </button>
      </div>

      {/* Expandable card — only rendered when open and summary exists */}
      {isOpen && summary !== null && (
        <div className="mt-2 p-4 border border-blue-100 bg-blue-50 rounded-lg">
          <p
            className="text-sm text-gray-700 leading-relaxed"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            {summary}
          </p>
        </div>
      )}

      {/* Floating AI Chatbot panel */}
      <AnimatePresence>
        {isChatOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed bottom-5 right-5 z-50 w-[min(26rem,calc(100vw-2rem))]"
          >
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsChatOpen(false)}
                aria-label="Close AI Chatbot"
                title="Close"
                className="absolute top-3.5 right-3.5 z-10 inline-flex h-7 w-7 items-center justify-center rounded-[6px] text-white/80 transition-colors hover:bg-white/15 hover:text-white cursor-pointer focus:outline-none focus:ring-2 focus:ring-white/30"
              >
                <X size={15} aria-hidden="true" />
              </button>
              <ChatMessages
                messages={initialChatMessages}
                autoPlay={false}
                showReplay={false}
                interactive={true}
                onSendMessage={handleSendChatMessage}
                title="BizScraper AI"
                subtitle="Workspace Assistant"
                placeholder="Ask about these results..."
                className="h-[520px] max-h-[calc(100vh-3rem)] w-full"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
