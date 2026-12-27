import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Database,
  Download,
  FileSpreadsheet,
  Filter,
  Info,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Table2,
  Clock,
  Mail,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import AiShowcase from "./AiShowcase";
import HeroProductPreview from "./HeroProductPreview";
import "./LandingPage.css";

const WORKFLOW_STAGES = [
  {
    id: "search",
    index: "01",
    label: "Search",
    description:
      "Enter a location and business keyword to query Google Places for matching businesses across Indian cities and regions.",
    tag: "GET /api/search",
  },
  {
    id: "refine",
    index: "02",
    label: "Refine",
    description:
      "Narrow your result set with multi-select City and Type filter chips, sort by name or rating, and toggle columns with undo/redo.",
    tag: "Client-side filters & sort",
  },
  {
    id: "export",
    index: "03",
    label: "Export",
    description:
      "Download a structured CSV containing only the filtered rows, ready for Excel, Google Sheets, or your CRM import.",
    tag: "GET /api/export",
  },
];

const CSV_SCHEMA = [
  { field: "Name", desc: "Business name" },
  { field: "Address", desc: "Street address" },
  { field: "City", desc: "City / locality" },
  { field: "State", desc: "State or region" },
  { field: "Pincode", desc: "Postal code" },
  { field: "Phone", desc: "Contact number" },
  { field: "Email", desc: "If available" },
  { field: "Website", desc: "Website URL" },
  { field: "Rating", desc: "Google rating" },
  { field: "Type", desc: "Business category" },
  { field: "Google Maps Link", desc: "Direct map URL" },
];

const fadeUp = {
  initial: { opacity: 0, y: 12 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
};

export default function LandingPage() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  const [activeStage, setActiveStage] = useState("search");
  const [waitlistEmail, setWaitlistEmail] = useState("");
  const [waitlistNotice, setWaitlistNotice] = useState(null);
  const [contactNotice, setContactNotice] = useState(null);
  const tabRefs = useRef({});

  const handleStageKeyDown = (e, currentIndex) => {
    const total = WORKFLOW_STAGES.length;
    let nextIndex = null;

    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      nextIndex = (currentIndex + 1) % total;
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      nextIndex = (currentIndex - 1 + total) % total;
    } else if (e.key === "Home") {
      nextIndex = 0;
    } else if (e.key === "End") {
      nextIndex = total - 1;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      const nextStage = WORKFLOW_STAGES[nextIndex];
      setActiveStage(nextStage.id);
      tabRefs.current[nextStage.id]?.focus();
    }
  };

  const handleLaunchConsole = () => {
    if (user) {
      sessionStorage.setItem("lastActiveTime", Date.now().toString());
      sessionStorage.removeItem("consoleEntryTime");
      navigate("/console");
    } else {
      navigate("/login");
    }
  };

  const handleWaitlistSubmit = (e) => {
    e.preventDefault();
    const trimmed = waitlistEmail.trim();
    if (!trimmed) return;
    setWaitlistNotice(
      `Waitlist registration is not yet connected to a backend service. "${trimmed}" was not stored or submitted.`,
    );
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    setContactNotice(
      "Contact message delivery is not yet connected to a backend service. No message was sent.",
    );
  };

  const currentStage =
    WORKFLOW_STAGES.find((stage) => stage.id === activeStage) || WORKFLOW_STAGES[0];

  return (
    <MotionConfig reducedMotion="user">
      <div className="landing-wrapper">
        {/* A. NAVIGATION & B. HERO */}
        <header className="hero">
          <div className="nav-wrap">
            <nav className="shell nav" aria-label="Primary navigation">
              <a href="#top" id="top" className="brand" aria-label="BizScraper Pro home">
                Biz<span>Scraper</span>&nbsp;Pro
              </a>

              <div className="nav-actions">
                <button
                  type="button"
                  className="button button-outline-primary"
                  onClick={handleLaunchConsole}
                >
                  Launch Console
                </button>
                {user ? (
                  <button
                    type="button"
                    className="button button-outline-danger"
                    onClick={signOut}
                  >
                    Sign Out
                  </button>
                ) : (
                  <button
                    type="button"
                    className="button button-outline"
                    onClick={() => navigate("/login")}
                  >
                    Sign In
                  </button>
                )}
              </div>
            </nav>
          </div>

          <div className="shell">
            <div className="hero-grid">
              <motion.div
                className="hero-copy-col"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <p className="eyebrow">LOCAL BUSINESS DATA, REFINED</p>
                <h1>
                  Find businesses.
                  <br />
                  <strong>Build better lists.</strong>
                </h1>
                <p className="hero-copy">
                  Search any Indian city by keyword and turn Google Places listings into clean,
                  filtered CSV data in minutes.
                </p>

                <div className="hero-actions">
                  <a className="button button-light" href="#waitlist">
                    Join the waitlist <ArrowRight size={14} aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    className="hero-secondary-link"
                    onClick={handleLaunchConsole}
                  >
                    Open workspace
                  </button>
                </div>

                <div className="hero-meta" aria-label="Key product attributes">
                  <span className="hero-meta-item">
                    <MapPin size={13} aria-hidden="true" />
                    Google Places search
                  </span>
                  <span className="hero-meta-item">
                    <Filter size={13} aria-hidden="true" />
                    City &amp; type filters
                  </span>
                  <span className="hero-meta-item">
                    <Download size={13} aria-hidden="true" />
                    Structured CSV export
                  </span>
                </div>
              </motion.div>

              {/* Art-directed animated product interface preview */}
              <div className="preview-col">
                <HeroProductPreview />
              </div>
            </div>
          </div>
        </header>

        <main>
          {/* C. INTRODUCTION */}
          <section className="intro" aria-label="Product introduction">
            <div className="shell">
              <motion.div className="intro-layout" {...fadeUp}>
                <p className="intro-rail-label">Why it exists</p>
                <div className="intro-content">
                  <h2>
                    A faster, cleaner way to build <strong>business lists that work.</strong>
                  </h2>
                  <div className="intro-grid">
                    <p>
                      Manual Google Maps research wastes hours across tabs and spreadsheets.
                      BizScraper Pro gathers names, addresses, phone numbers, ratings, websites, and
                      map links into one structured table.
                    </p>
                    <p>
                      Enter a business keyword and location. Filter by city or category, sort by
                      rating, hide columns you do not need, and export the exact rows you want as a
                      CSV.
                    </p>
                  </div>
                  <div className="intro-cta-row">
                    <a className="button" href="#waitlist">
                      Join the waitlist
                    </a>
                  </div>
                </div>
              </motion.div>
            </div>
          </section>

          {/* D. ABOUT / FEATURES — Asymmetric Editorial Hierarchy */}
          <section className="features" aria-label="Product capabilities">
            <div className="shell">
              <div className="features-header">
                <div>
                  <p className="section-eyebrow">About BizScraper Pro</p>
                  <h2>Focused on the details that make a list usable.</h2>
                </div>
                <p>
                  A straightforward workspace for analysts, sales professionals, and agencies who
                  need reliable local business records without manual copy-pasting.
                </p>
              </div>

              {/* Primary 3 capabilities — 01 emphasized */}
              <div className="feature-primary-grid">
                <motion.article className="feature-primary feature-primary-lead" {...fadeUp}>
                  <div className="feature-primary-top">
                    <div className="feature-icon" aria-hidden="true">
                      <Search size={16} />
                    </div>
                    <span className="step-index">01 · Core</span>
                  </div>
                  <h3>Local business search</h3>
                  <p>
                    Query Google Places by keyword and location to pull relevant businesses across
                    any city, district, or state in India. Repeat queries are cached for faster
                    turnaround.
                  </p>
                  <div className="feature-detail-line">Keyword + Location → Google Places</div>
                </motion.article>

                <motion.article
                  className="feature-primary"
                  {...fadeUp}
                  transition={{ duration: 0.35, delay: 0.05 }}
                >
                  <div className="feature-primary-top">
                    <div className="feature-icon" aria-hidden="true">
                      <Table2 size={16} />
                    </div>
                    <span className="step-index">02</span>
                  </div>
                  <h3>Structured business details</h3>
                  <p>
                    Review the essential fields side by side: name, street address, city, state,
                    pincode, phone, website, category, Google rating, and a direct Google Maps link.
                  </p>
                  <div className="feature-detail-line">Up to 11 standardized fields per row</div>
                </motion.article>

                <motion.article
                  className="feature-primary"
                  {...fadeUp}
                  transition={{ duration: 0.35, delay: 0.1 }}
                >
                  <div className="feature-primary-top">
                    <div className="feature-icon" aria-hidden="true">
                      <Filter size={16} />
                    </div>
                    <span className="step-index">03</span>
                  </div>
                  <h3>Smart filtering &amp; exports</h3>
                  <p>
                    Refine results with multi-select City and Type chips built dynamically from your
                    search. Sort by name or rating and download only the filtered rows as CSV.
                  </p>
                  <div className="feature-detail-line">Filtered view → Ready-to-use CSV</div>
                </motion.article>
              </div>

              {/* Supporting capabilities */}
              <div className="feature-secondary-grid">
                <article className="feature-secondary">
                  <div className="feature-secondary-head">
                    <Database size={15} aria-hidden="true" />
                    <h3>Google Places source</h3>
                  </div>
                  <p>
                    Ratings, categories, and locations come directly from Google Places rather than
                    unverified third-party directories.
                  </p>
                </article>

                <article className="feature-secondary">
                  <div className="feature-secondary-head">
                    <Sparkles size={15} aria-hidden="true" />
                    <h3>AI summary &amp; assistant</h3>
                  </div>
                  <p>
                    Generate a concise summary of your search results or ask questions about the
                    current list directly inside the console.
                  </p>
                </article>

                <article className="feature-secondary">
                  <div className="feature-secondary-head">
                    <ShieldCheck size={15} aria-hidden="true" />
                    <h3>Protected access</h3>
                  </div>
                  <p>
                    Authenticated workspace sessions with CAPTCHA gating and rate-limited search
                    requests keep usage predictable.
                  </p>
                </article>
              </div>
            </div>
          </section>

          {/* E. PRODUCT WORKFLOW (Replaces spider-web diagram) */}
          <section className="workflow" aria-label="Product workflow">
            <div className="shell">
              <div className="workflow-header">
                <p className="section-eyebrow">How it works</p>
                <h2>One linear workflow from search to spreadsheet.</h2>
                <p>
                  No multi-source scraping maze or disconnected tabs. Move from a query to a
                  filtered CSV inside a single interface.
                </p>
              </div>

              <div className="workflow-grid">
                <div className="workflow-tabs" role="tablist" aria-label="Workflow steps">
                  {WORKFLOW_STAGES.map((stage, index) => {
                    const isActive = activeStage === stage.id;
                    return (
                      <button
                        key={stage.id}
                        ref={(el) => {
                          tabRefs.current[stage.id] = el;
                        }}
                        type="button"
                        role="tab"
                        id={`tab-${stage.id}`}
                        tabIndex={isActive ? 0 : -1}
                        aria-selected={isActive}
                        aria-controls={`panel-${stage.id}`}
                        className={`workflow-tab ${isActive ? "active" : ""}`}
                        onClick={() => setActiveStage(stage.id)}
                        onKeyDown={(e) => handleStageKeyDown(e, index)}
                      >
                        <span className="workflow-tab-num">{stage.index}</span>
                        <span>
                          <span className="workflow-tab-title">{stage.label}</span>
                          <span className="workflow-tab-desc">{stage.description}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="workflow-stage-panel">
                  <div className="workflow-panel-head">
                    <span className="workflow-panel-title">
                      {currentStage.index} — {currentStage.label}
                    </span>
                    <span className="workflow-panel-tag">{currentStage.tag}</span>
                  </div>

                  <AnimatePresence mode="wait">
                    {activeStage === "search" && (
                      <motion.div
                        key="search"
                        id="panel-search"
                        role="tabpanel"
                        aria-labelledby="tab-search"
                        className="stage-card"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.18 }}
                      >
                        <div className="stage-form-row">
                          <div className="preview-field">
                            <span className="preview-field-label">Location</span>
                            <span className="preview-field-val">
                              <MapPin size={12} color="#64748b" aria-hidden="true" />
                              Jharkhand
                            </span>
                          </div>
                          <div className="preview-field">
                            <span className="preview-field-label">Keyword</span>
                            <span className="preview-field-val">
                              <Search size={12} color="#64748b" aria-hidden="true" />
                              Coaching centre
                            </span>
                          </div>
                        </div>

                        <div className="preview-table-wrap">
                          <table className="preview-table">
                            <thead>
                              <tr>
                                <th scope="col">Query Parameter</th>
                                <th scope="col">Example</th>
                                <th scope="col">Behavior</th>
                              </tr>
                            </thead>
                            <tbody>
                              <tr>
                                <td className="preview-biz-name">location</td>
                                <td>Jamshedpur / Jharkhand</td>
                                <td>Scopes Places search</td>
                              </tr>
                              <tr>
                                <td className="preview-biz-name">keyword</td>
                                <td>institute, cafes, gym</td>
                                <td>Matches business category</td>
                              </tr>
                            </tbody>
                          </table>
                        </div>

                        <p className="stage-note">
                          Requests are rate-limited (10/minute) and cached in the database so
                          repeated queries return instantly without redundant lookups.
                        </p>
                      </motion.div>
                    )}

                    {activeStage === "refine" && (
                      <motion.div
                        key="refine"
                        id="panel-refine"
                        role="tabpanel"
                        aria-labelledby="tab-refine"
                        className="stage-card"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.18 }}
                      >
                        <div className="stage-chip-group">
                          <div className="stage-chip-line">
                            <span className="stage-chip-label">City</span>
                            <span className="preview-chip">All</span>
                            <span className="preview-chip active">
                              <Check size={10} aria-hidden="true" />
                              Jamshedpur
                            </span>
                            <span className="preview-chip">Ranchi</span>
                          </div>
                          <div className="stage-chip-line">
                            <span className="stage-chip-label">Type</span>
                            <span className="preview-chip active">
                              <Check size={10} aria-hidden="true" />
                              Coaching Centre
                            </span>
                            <span className="preview-chip">Training Institute</span>
                          </div>
                          <div className="stage-chip-line">
                            <span className="stage-chip-label">Sort</span>
                            <span className="preview-chip">Name (A–Z)</span>
                            <span className="preview-chip active">Rating (High–Low)</span>
                          </div>
                        </div>

                        <p className="stage-note">
                          Filter chips are generated dynamically from the cities and business types
                          returned by your search. Toggle column visibility at any time with full
                          Undo and Redo history before exporting.
                        </p>
                      </motion.div>
                    )}

                    {activeStage === "export" && (
                      <motion.div
                        key="export"
                        id="panel-export"
                        role="tabpanel"
                        aria-labelledby="tab-export"
                        className="stage-card"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.18 }}
                      >
                        <div className="stage-csv-header">
                          <span className="stage-csv-file">
                            <FileSpreadsheet size={15} color="#1a56db" aria-hidden="true" />
                            coaching_centre_jharkhand_YYYY-MM-DD.csv
                          </span>
                          <span className="preview-export-pill">
                            <Download size={11} aria-hidden="true" />
                            UTF-8 CSV
                          </span>
                        </div>

                        <div className="stage-csv-cols">
                          {CSV_SCHEMA.map((item) => (
                            <span key={item.field} className="schema-field">
                              {item.field}
                            </span>
                          ))}
                        </div>

                        <p className="stage-note">
                          Export preserves your active City and Type filters so downloaded files
                          contain only the matching rows, with missing values cleanly formatted.
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </section>

          {/* AI PRODUCT SHOWCASE */}
          <AiShowcase onLaunchConsole={handleLaunchConsole} />

          {/* F. TOOLS SECTION */}
          <section className="tools" aria-label="Workspace tools">
            <div className="shell tools-grid">
              <div>
                <p className="section-eyebrow">Workspace design</p>
                <h2>All the tools you need to build a list.</h2>
                <p className="tools-intro">
                  Find the right businesses, shape the table to fit your workflow, and export clean
                  data wherever it needs to go.
                </p>
              </div>

              <div className="tool-list">
                <article className="tool">
                  <span className="tool-number">01</span>
                  <div>
                    <h3>Unified search workspace</h3>
                    <p>
                      Search, review results, apply filters, sort ratings, and generate an AI
                      summary without jumping between disconnected browser tabs.
                    </p>
                  </div>
                </article>
                <article className="tool">
                  <span className="tool-number">02</span>
                  <div>
                    <h3>Column controls with history</h3>
                    <p>
                      Show or hide individual table columns to keep your screen focused, with
                      built-in Undo and Redo controls if you change your mind.
                    </p>
                  </div>
                </article>
                <article className="tool">
                  <span className="tool-number">03</span>
                  <div>
                    <h3>Consistent CSV handoffs</h3>
                    <p>
                      Every export uses the same predictable column layout, making files easy to
                      share with a client, import into a CRM, or open directly in Excel.
                    </p>
                  </div>
                </article>
              </div>
            </div>
          </section>

          {/* G. PRACTICAL USE CASES (Replaces unimplemented Team Collaboration section) */}
          <section className="use-cases" aria-label="Use cases and export schema">
            <div className="shell use-cases-grid">
              <div>
                <p className="section-eyebrow on-dark">Practical output</p>
                <h2>Built for real outreach and research lists.</h2>
                <p className="use-cases-copy">
                  BizScraper Pro focuses on producing clean, verifiable spreadsheets you can act on
                  immediately — without adding bloated project-management features you do not need.
                </p>

                <div className="use-case-list">
                  <div className="use-case-item">
                    <strong>Sales prospecting</strong>
                    <span>
                      Pull local businesses by category and city with phone numbers, websites, and
                      ratings ready for outbound qualification.
                    </span>
                  </div>
                  <div className="use-case-item">
                    <strong>Territory &amp; market mapping</strong>
                    <span>
                      Compare business density and average ratings across cities using dynamic City
                      filters and quick AI summaries.
                    </span>
                  </div>
                  <div className="use-case-item">
                    <strong>Client research deliverables</strong>
                    <span>
                      Export consistent, formatted CSVs with direct Google Maps links for rapid
                      verification and handoff.
                    </span>
                  </div>
                </div>
              </div>

              <div className="schema-panel">
                <div className="schema-panel-head">
                  <span className="schema-panel-title">Export CSV Schema</span>
                  <span className="schema-panel-meta">11 columns · UTF-8 CSV</span>
                </div>
                <div className="schema-table-wrap">
                  <table className="schema-table">
                    <thead>
                      <tr>
                        <th scope="col">#</th>
                        <th scope="col">Column Header</th>
                        <th scope="col">Contents</th>
                      </tr>
                    </thead>
                    <tbody>
                      {CSV_SCHEMA.map((item, idx) => (
                        <tr key={item.field}>
                          <td className="schema-idx">{String(idx + 1).padStart(2, "0")}</td>
                          <td className="schema-col-name">
                            <code>{item.field}</code>
                          </td>
                          <td className="schema-col-desc">{item.desc}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="schema-footnote">
                  Fields are populated from Google Places results where available; missing values
                  export as an em dash (—).
                </p>
              </div>
            </div>
          </section>

          {/* H. WAITLIST SECTION */}
          <section id="waitlist" className="waitlist" aria-label="Waitlist sign up">
            <div className="shell">
              <div className="waitlist-inner">
                <p className="section-eyebrow">Early access</p>
                <h2>
                  Join <strong>our waitlist</strong> for faster local business research.
                </h2>
                <p className="waitlist-sub">
                  Receive launch updates, product announcements, and access details as BizScraper
                  Pro evolves.
                </p>

                <form
                  className="signup"
                  onSubmit={handleWaitlistSubmit}
                  aria-label="Waitlist signup form"
                >
                  <input
                    id="waitlist-email"
                    type="email"
                    required
                    placeholder="Your email address"
                    aria-label="Email address"
                    value={waitlistEmail}
                    onChange={(e) => {
                      setWaitlistEmail(e.target.value);
                      if (waitlistNotice) setWaitlistNotice(null);
                    }}
                  />
                  <button className="button" type="submit">
                    Join waitlist
                  </button>
                </form>

                {waitlistNotice ? (
                  <div className="form-notice" role="status" aria-live="polite">
                    <Info size={15} aria-hidden="true" />
                    <span>{waitlistNotice}</span>
                  </div>
                ) : (
                  <p className="form-hint">
                    Note: Waitlist backend storage is not yet connected in this build.
                  </p>
                )}

                <div className="benefits">
                  <article className="benefit">
                    <Clock size={18} aria-hidden="true" />
                    <h3>Early access</h3>
                    <p>Be notified first when expanded quotas and new export options roll out.</p>
                  </article>
                  <article className="benefit">
                    <Mail size={18} aria-hidden="true" />
                    <h3>Product updates</h3>
                    <p>Occasional release notes covering workflow improvements and API changes.</p>
                  </article>
                  <article className="benefit">
                    <ShieldCheck size={18} aria-hidden="true" />
                    <h3>Privacy first</h3>
                    <p>
                      Emails are intended strictly for launch communication with zero third-party
                      resale.
                    </p>
                  </article>
                </div>
              </div>
            </div>
          </section>

          {/* I. CONTACT SECTION */}
          <section className="contact" aria-label="Contact">
            <div className="shell contact-grid">
              <div>
                <p className="section-eyebrow">Contact</p>
                <h2>
                  Do you have <strong>any questions?</strong>
                </h2>
                <p className="contact-copy">
                  Share how you currently build local business lists or what regions and export
                  formats would be most useful for your workflow.
                </p>
              </div>

              <form
                className="contact-form"
                onSubmit={handleContactSubmit}
                aria-label="Contact form"
              >
                <div className="field-group">
                  <label htmlFor="contact-name">Name</label>
                  <input id="contact-name" required placeholder="Your name" />
                </div>

                <div className="field-group">
                  <label htmlFor="contact-email">Email</label>
                  <input
                    id="contact-email"
                    required
                    type="email"
                    placeholder="you@example.com"
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="contact-message">Message</label>
                  <textarea
                    id="contact-message"
                    required
                    placeholder="Tell us about your use case..."
                  />
                </div>

                <button className="button" type="submit">
                  Send message
                </button>

                {contactNotice && (
                  <div className="form-notice" role="status" aria-live="polite">
                    <Info size={15} aria-hidden="true" />
                    <span>{contactNotice}</span>
                  </div>
                )}
              </form>
            </div>
          </section>
        </main>

        {/* J. FOOTER */}
        <footer className="footer">
          <div className="shell footer-inner">
            <div className="footer-brand">
              Biz<span>Scraper</span>&nbsp;Pro
            </div>
            <div className="footer-meta">
              <span>Local business data powered by Google Places</span>
              <span>© {new Date().getFullYear()} BizScraper Pro</span>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
