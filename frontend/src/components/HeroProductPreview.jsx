import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import {
  Check,
  Download,
  MapPin,
  RotateCcw,
  Search,
  Sparkles,
  Star,
} from "lucide-react";
import "./HeroProductPreview.css";

const SAMPLE_ROWS = [
  {
    name: "Apex Science Academy",
    city: "Jamshedpur",
    rating: "4.6",
    type: "Coaching Centre",
    phone: "+91 657 242 XXXX",
  },
  {
    name: "Scholars Point Institute",
    city: "Jamshedpur",
    rating: "4.4",
    type: "Coaching Centre",
    phone: "+91 657 223 XXXX",
  },
  {
    name: "Kalinga Career Hub",
    city: "Ranchi",
    rating: "4.5",
    type: "Coaching Centre",
    phone: "+91 651 233 XXXX",
  },
];

export default function HeroProductPreview() {
  const containerRef = useRef(null);
  const timersRef = useRef([]);
  const hasPlayedRef = useRef(false);

  const isInView = useInView(containerRef, { once: true, amount: 0.2 });
  const prefersReducedMotion = useReducedMotion();

  // Phases:
  // 0 = pre-init, 1 = frame, 2 = search+chips, 3 = table rows,
  // 4 = AI summary, 5 = assistant + user msg, 6 = typing, 7 = assistant reply
  const [phase, setPhase] = useState(() => (prefersReducedMotion ? 7 : 0));

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  }, []);

  const startSequence = useCallback(() => {
    clearTimers();
    if (prefersReducedMotion) return;

    timersRef.current.push(setTimeout(() => setPhase(1), 0));
    timersRef.current.push(setTimeout(() => setPhase(2), 140));
    timersRef.current.push(setTimeout(() => setPhase(3), 340));
    timersRef.current.push(setTimeout(() => setPhase(4), 760));
    timersRef.current.push(setTimeout(() => setPhase(5), 1060));
    timersRef.current.push(setTimeout(() => setPhase(6), 1320));
    timersRef.current.push(setTimeout(() => setPhase(7), 1820));
  }, [clearTimers, prefersReducedMotion]);

  useEffect(() => {
    if (prefersReducedMotion) return;
    if (isInView && !hasPlayedRef.current) {
      hasPlayedRef.current = true;
      startSequence();
    }
  }, [isInView, prefersReducedMotion, startSequence]);

  useEffect(() => {
    return () => {
      clearTimers();
      hasPlayedRef.current = false;
    };
  }, [clearTimers]);

  const handleReplay = () => {
    hasPlayedRef.current = true;
    startSequence();
  };

  const p = prefersReducedMotion ? 7 : phase;

  return (
    <div ref={containerRef} className="hero-preview-frame">
      <motion.figure
        className="hero-preview"
        aria-label="Animated demonstration of BizScraper Pro search, results table, AI summary, and workspace assistant"
        initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
        animate={p >= 1 ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Top Application Chrome */}
        <div className="hero-preview-chrome">
          <div className="hero-preview-brand">
            Biz<span>Scraper</span>&nbsp;Pro
          </div>
          <div className="hero-preview-chrome-right">
            <span className="hero-preview-badge">Sample layout · Not live API data</span>
            <button
              type="button"
              className="hero-preview-replay"
              onClick={handleReplay}
              aria-label="Replay product preview animation"
            >
              <RotateCcw size={10} aria-hidden="true" />
              Replay
            </button>
          </div>
        </div>

        <div className="hero-preview-body">
          {/* Phase 2: Search Bar & Filter Chips */}
          <motion.div
            initial={false}
            animate={p >= 2 ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="hero-preview-search-bar" aria-hidden="true">
              <div className="hero-preview-field">
                <span className="hero-preview-field-label">Location</span>
                <span className="hero-preview-field-val">
                  <MapPin size={11} color="#64748b" />
                  Jharkhand
                </span>
              </div>
              <div className="hero-preview-field">
                <span className="hero-preview-field-label">Keyword</span>
                <span className="hero-preview-field-val">
                  <Search size={11} color="#64748b" />
                  Coaching centre
                </span>
              </div>
              <div className="hero-preview-search-btn">
                <Search size={11} />
                Search
              </div>
            </div>
          </motion.div>

          <motion.div
            className="hero-preview-controls"
            aria-hidden="true"
            initial={false}
            animate={p >= 2 ? { opacity: 1, y: 0 } : { opacity: 0, y: 5 }}
            transition={{ duration: 0.25, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="hero-preview-chips">
              <span className="hero-preview-chip active">
                <Check size={9} />
                Jamshedpur
              </span>
              <span className="hero-preview-chip">Ranchi</span>
              <span className="hero-preview-chip active">Rating: High–Low</span>
            </div>
            <span className="hero-preview-export">
              <Download size={10} />
              Download CSV
            </span>
          </motion.div>

          {/* Phase 3: Business Results Table (Foundation — stays visible) */}
          <div className="hero-preview-table-wrap">
            <table className="hero-preview-table">
              <thead>
                <tr>
                  <th scope="col">Business Name</th>
                  <th scope="col">City</th>
                  <th scope="col">Rating</th>
                  <th scope="col">Type</th>
                  <th scope="col">Phone</th>
                </tr>
              </thead>
              <tbody>
                {SAMPLE_ROWS.map((row, index) => (
                  <motion.tr
                    key={row.name}
                    initial={false}
                    animate={
                      p >= 3
                        ? { opacity: 1, y: 0 }
                        : { opacity: 0, y: 5 }
                    }
                    transition={{
                      duration: 0.22,
                      delay: p >= 3 && !prefersReducedMotion ? index * 0.075 : 0,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    <td className="hero-preview-biz">{row.name}</td>
                    <td>{row.city}</td>
                    <td>
                      <span className="hero-preview-rating">
                        <Star size={10} fill="#f59e0b" color="#f59e0b" aria-hidden="true" />
                        {row.rating}
                      </span>
                    </td>
                    <td>
                      <span className="hero-preview-type">{row.type}</span>
                    </td>
                    <td>{row.phone}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Phase 4: Integrated AI Summary */}
          <motion.div
            className="hero-preview-summary"
            initial={false}
            animate={p >= 4 ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="hero-preview-summary-head">
              <span className="hero-preview-summary-title">
                <span aria-hidden="true">✦</span> AI Summary
              </span>
              <span className="hero-preview-summary-stats">
                28 sample results · Jamshedpur &amp; Ranchi · Avg 4.4★ · 25 phones · 18 websites
              </span>
            </div>
            <p className="hero-preview-summary-body">
              Coaching centres in Jharkhand average 4.4★, led by Apex Science Academy (4.6) in
              Jamshedpur and Kalinga Career Hub (4.5) in Ranchi.
            </p>
          </motion.div>

          {/* Phase 5–7: Integrated BizScraper AI Assistant */}
          <motion.div
            className="hero-preview-assistant"
            initial={false}
            animate={p >= 5 ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="hero-preview-assistant-head">
              <div className="hero-preview-assistant-id">
                <div className="hero-preview-assistant-icon" aria-hidden="true">
                  <Sparkles size={12} />
                  <span className="hero-preview-assistant-dot" />
                </div>
                <div>
                  <p className="hero-preview-assistant-title">
                    Biz<span>Scraper</span> AI
                  </p>
                  <p className="hero-preview-assistant-sub">Workspace Assistant</p>
                </div>
              </div>
              <span className="hero-preview-assistant-ctx">28 results in context</span>
            </div>

            <div className="hero-preview-chat" aria-live="polite">
              <AnimatePresence mode="wait">
                {p >= 5 && (
                  <motion.div
                    key="hero-user-q"
                    className="hero-preview-msg user"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="hero-preview-bubble user">
                      Which city has the highest-rated centre?
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence mode="wait">
                {p === 6 && (
                  <motion.div
                    key="hero-typing"
                    className="hero-preview-msg assistant"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    aria-label="Sample assistant typing indicator"
                  >
                    <span className="hero-preview-msg-avatar" aria-hidden="true">
                      <Sparkles size={10} />
                    </span>
                    <div className="hero-preview-typing">
                      {[0, 1, 2].map((dot) => (
                        <motion.span
                          key={dot}
                          className="hero-preview-typing-dot"
                          animate={{ opacity: [0.35, 1, 0.35] }}
                          transition={{
                            duration: 0.7,
                            repeat: Infinity,
                            delay: dot * 0.15,
                            ease: "easeInOut",
                          }}
                        />
                      ))}
                    </div>
                  </motion.div>
                )}

                {p >= 7 && (
                  <motion.div
                    key="hero-assistant-a"
                    className="hero-preview-msg assistant"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <span className="hero-preview-msg-avatar" aria-hidden="true">
                      <Sparkles size={10} />
                    </span>
                    <div className="hero-preview-bubble assistant">
                      Jamshedpur leads with Apex Science Academy at 4.6★, followed by Kalinga Career
                      Hub in Ranchi (4.5★).
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>

        <figcaption className="hero-preview-footer">
          <span>Search → Results → AI Summary → Workspace Assistant</span>
          <span>11 CSV columns supported</span>
        </figcaption>
      </motion.figure>
    </div>
  );
}
