import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  MessageSquare,
  SearchCheck,
  Send,
  Sparkles,
} from "lucide-react";
import "./AiShowcase.css";

const SAMPLE_PROMPTS = [
  {
    id: "summarise",
    label: "Summarise my search results.",
    question: "Summarise my search results.",
    answer:
      "You have 28 coaching centres loaded for Jharkhand, led by Jamshedpur (15) and Ranchi (9). 25 records include a phone number, 18 include a website, and the average rating is 4.4.",
  },
  {
    id: "compare",
    label: "Compare businesses by location.",
    question: "Compare businesses by location.",
    answer:
      "• Jamshedpur: 15 listings, avg rating 4.4 (top: Apex Science Academy at 4.6)\n• Ranchi: 9 listings, avg rating 4.3 (top: Kalinga Career Hub at 4.5)\n• Dhanbad: 4 listings, avg rating 4.1",
  },
  {
    id: "websites",
    label: "Find businesses with website details.",
    question: "Find businesses with website details.",
    answer:
      "18 of 28 listings include a website URL in the current result set. Top-rated matches with both a website and phone number include Apex Science Academy (4.6) and Kalinga Career Hub (4.5).",
  },
];

export default function AiShowcase({ onLaunchConsole }) {
  const timersRef = useRef([]);
  const prefersReducedMotion = useReducedMotion();

  const [selectedPromptId, setSelectedPromptId] = useState(SAMPLE_PROMPTS[0].id);
  const [isTyping, setIsTyping] = useState(false);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const handleSelectPrompt = (promptId) => {
    if (promptId === selectedPromptId && !isTyping) return;
    clearTimers();
    setSelectedPromptId(promptId);

    if (prefersReducedMotion) {
      setIsTyping(false);
      return;
    }

    setIsTyping(true);
    timersRef.current.push(setTimeout(() => setIsTyping(false), 380));
  };

  const activePrompt =
    SAMPLE_PROMPTS.find((item) => item.id === selectedPromptId) || SAMPLE_PROMPTS[0];

  return (
    <section
      className="ai-showcase"
      aria-label="Interactive AI prompt explorer"
    >
      <div className="ai-showcase-shell">
        <div className="ai-showcase-grid">
          {/* LEFT COLUMN */}
          <div className="ai-showcase-copy">
            <p className="ai-showcase-eyebrow">INTELLIGENT BUSINESS RESEARCH</p>
            <h2 className="ai-showcase-heading">
              Don&apos;t just collect data. <strong>Understand it.</strong>
            </h2>
            <p className="ai-showcase-lead">
              Once your search results load in BizScraper Pro, generate a concise summary or open
              the workspace assistant to ask direct questions about the businesses in front of you.
            </p>

            <ul className="ai-showcase-benefits">
              <li className="ai-showcase-benefit">
                <span className="ai-showcase-benefit-icon" aria-hidden="true">
                  <BarChart3 size={15} />
                </span>
                <div>
                  <h3>Understand search results faster</h3>
                  <p>
                    Get an instant overview of total listings, covered cities, phone and website
                    completeness, and top-rated businesses.
                  </p>
                </div>
              </li>
              <li className="ai-showcase-benefit">
                <span className="ai-showcase-benefit-icon" aria-hidden="true">
                  <MessageSquare size={15} />
                </span>
                <div>
                  <h3>Ask follow-up questions</h3>
                  <p>
                    Query your active search dataset in plain language without writing spreadsheet
                    formulas or switching tools.
                  </p>
                </div>
              </li>
              <li className="ai-showcase-benefit">
                <span className="ai-showcase-benefit-icon" aria-hidden="true">
                  <SearchCheck size={15} />
                </span>
                <div>
                  <h3>Explore available business information</h3>
                  <p>
                    Answers stay grounded in the loaded Google Places records—ratings, cities,
                    addresses, phone numbers, and websites.
                  </p>
                </div>
              </li>
            </ul>

            <button
              type="button"
              className="ai-showcase-cta"
              onClick={onLaunchConsole}
            >
              Explore AI in the workspace <ArrowRight size={13} aria-hidden="true" />
            </button>
          </div>

          {/* RIGHT COLUMN: Connected Summary + Assistant Demo */}
          <div className="ai-showcase-demo">
            <div className="ai-demo-frame">
              <div className="ai-demo-topbar">
                <span className="ai-demo-context">
                  <span className="ai-demo-dot" aria-hidden="true" />
                  Interactive prompt explorer · Sample data
                </span>
              </div>

              <div className="ai-demo-workspace">
                {/* Connected AI Summary Context */}
                <div className="ai-summary-card">
                  <div className="ai-summary-head">
                    <span className="ai-summary-title">
                      <span aria-hidden="true">✦</span> AI Summary
                    </span>
                    <span className="ai-summary-meta">
                      28 sample results · &ldquo;Coaching centre&rdquo; in Jharkhand
                    </span>
                  </div>
                  <p className="ai-summary-text">
                    The search returned 28 coaching centres across Jamshedpur, Ranchi, and
                    Dhanbad, with an average Google rating of 4.4. Phone numbers are available for
                    25 listings and websites for 18, led by Apex Science Academy (4.6) and Kalinga
                    Career Hub (4.5).
                  </p>
                </div>

                {/* Connected AI Assistant Panel */}
                <div className="ai-assistant-panel">
                  <div className="ai-assistant-header">
                    <div className="ai-assistant-identity">
                      <div className="ai-assistant-avatar" aria-hidden="true">
                        <Sparkles size={14} />
                        <span className="ai-assistant-status" />
                      </div>
                      <div>
                        <p className="ai-assistant-name">
                          Biz<span>Scraper</span> AI
                        </p>
                        <p className="ai-assistant-subtitle">Workspace Assistant</p>
                      </div>
                    </div>
                    <span className="ai-assistant-scope">28 results in context</span>
                  </div>

                  <div
                    className="ai-assistant-log"
                    role="log"
                    aria-label="Sample AI assistant conversation"
                    aria-live="polite"
                  >
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={`user-${activePrompt.id}`}
                        className="ai-msg-row user"
                        initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.18 }}
                      >
                        <div className="ai-msg-bubble user">{activePrompt.question}</div>
                      </motion.div>
                    </AnimatePresence>

                    <AnimatePresence mode="wait">
                      {isTyping ? (
                        <motion.div
                          key="typing"
                          className="ai-msg-row assistant"
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.14 }}
                          aria-label="Assistant is preparing a sample response"
                        >
                          <span className="ai-msg-avatar" aria-hidden="true">
                            <Sparkles size={12} />
                          </span>
                          <div className="ai-typing-bubble">
                            {[0, 1, 2].map((dot) => (
                              <motion.span
                                key={dot}
                                className="ai-typing-dot"
                                animate={{ opacity: [0.35, 1, 0.35] }}
                                transition={{
                                  duration: 0.75,
                                  repeat: Infinity,
                                  delay: dot * 0.15,
                                  ease: "easeInOut",
                                }}
                              />
                            ))}
                          </div>
                        </motion.div>
                      ) : (
                        <motion.div
                          key={`assistant-${activePrompt.id}`}
                          className="ai-msg-row assistant"
                          initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        >
                          <span className="ai-msg-avatar" aria-hidden="true">
                            <Sparkles size={12} />
                          </span>
                          <div className="ai-msg-bubble assistant">{activePrompt.answer}</div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <div className="ai-assistant-inputbar" aria-hidden="true">
                    <span className="ai-assistant-placeholder">
                      Demo preview — select a sample prompt below
                    </span>
                    <span className="ai-assistant-send-stub">
                      <Send size={12} />
                    </span>
                  </div>
                </div>

                {/* Selectable Sample Prompts */}
                <div className="ai-prompts-block">
                  <span className="ai-prompts-label">Try a sample prompt</span>
                  <div
                    className="ai-prompts-list"
                    role="group"
                    aria-label="Sample AI prompts"
                  >
                    {SAMPLE_PROMPTS.map((prompt) => {
                      const isActive = selectedPromptId === prompt.id;
                      return (
                        <button
                          key={prompt.id}
                          type="button"
                          className={`ai-prompt-btn ${isActive ? "active" : ""}`}
                          aria-pressed={isActive}
                          onClick={() => handleSelectPrompt(prompt.id)}
                        >
                          {prompt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
