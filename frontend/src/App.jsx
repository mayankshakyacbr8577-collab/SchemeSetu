import { useEffect, useState } from "react";
import { api } from "./api";
import Dashboard from "./views/Dashboard";
import FindSchemes from "./views/FindSchemes";
import Schemes from "./views/Schemes";
import Documents from "./views/Documents";
import AskAI from "./views/AskAI";

const VIEWS = [
  { id: "dashboard", label: "Overview", icon: IconDashboard, title: "Overview", sub: "Platform summary and quick actions" },
  { id: "find", label: "Find Schemes", icon: IconSearch, title: "Find Schemes", sub: "Manual entry or PDF profile analysis" },
  { id: "schemes", label: "Scheme Catalog", icon: IconLayers, title: "Scheme Catalog", sub: "Browse and search stored schemes" },
  { id: "documents", label: "Documents", icon: IconDoc, title: "Documents", sub: "Ingested PDFs and text chunks" },
  { id: "ask", label: "Ask AI", icon: IconChat, title: "Ask AI", sub: "Q&A over uploaded document chunks" },
];

function IconDashboard() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="9" rx="1.5" />
      <rect x="14" y="3" width="7" height="5" rx="1.5" />
      <rect x="14" y="12" width="7" height="9" rx="1.5" />
      <rect x="3" y="16" width="7" height="5" rx="1.5" />
    </svg>
  );
}

function IconSearch() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.3-4.3" />
    </svg>
  );
}

function IconLayers() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2L2 7l10 5 10-5-10-5z" />
      <path d="M2 17l10 5 10-5" />
      <path d="M2 12l10 5 10-5" />
    </svg>
  );
}

function IconDoc() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
    </svg>
  );
}

function IconChat() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}

function IconSun() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  );
}

function IconMoon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

function IconMenu() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 6h18M3 12h18M3 18h18" />
    </svg>
  );
}

function IconClose() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  );
}

const THEME_KEY = "schemesetu-theme";

function readTheme() {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === "light" || stored === "dark") return stored;
  } catch {
    // localStorage unavailable — fall through to system preference
  }
  return window.matchMedia("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
}

export default function App() {
  const [view, setView] = useState("dashboard");
  const [backend, setBackend] = useState("checking"); // checking | online | offline
  const [theme, setTheme] = useState(readTheme);
  const [navOpen, setNavOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // storage unavailable — theme still applies for this session
    }
  }, [theme]);

  useEffect(() => {
    let cancelled = false;
    const check = async () => {
      try {
        await api.status();
        if (!cancelled) setBackend("online");
      } catch {
        if (!cancelled) setBackend("offline");
      }
    };
    check();
    const interval = setInterval(check, 30000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  const navigate = (id) => {
    setView(id);
    setNavOpen(false);
  };

  const current = VIEWS.find((v) => v.id === view) || VIEWS[0];
  const isDark = theme === "dark";

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${navOpen ? "open" : ""}`}
        onClick={() => setNavOpen(false)}
        aria-hidden="true"
      />
      <aside className={`sidebar ${navOpen ? "open" : ""}`}>
        <div className="sidebar-brand">
          <div className="brand-mark">S</div>
          <div className="brand-name">
            Scheme<span>Setu</span>
          </div>
          <button
            className="nav-toggle sidebar-close"
            onClick={() => setNavOpen(false)}
            aria-label="Close navigation menu"
          >
            <IconClose />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section">Platform</div>
          {VIEWS.map((v) => (
            <button
              key={v.id}
              className={`nav-item ${view === v.id ? "active" : ""}`}
              onClick={() => navigate(v.id)}
            >
              <v.icon />
              <span className="label">{v.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          AI-powered scheme discovery
          <br />
          <span className="muted">v0.1 · Spring Boot + Groq</span>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="nav-toggle"
              onClick={() => setNavOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={navOpen}
            >
              <IconMenu />
            </button>
            <div>
              <div className="topbar-title">{current.title}</div>
              <div className="topbar-sub">{current.sub}</div>
            </div>
          </div>
          <div className="topbar-right">
            <div
              className="status-pill"
              title={
                backend === "online"
                  ? "Backend API is reachable"
                  : backend === "offline"
                  ? "Backend API is unreachable — is Spring Boot running on :8080?"
                  : "Checking backend…"
              }
            >
              <span className={`status-dot ${backend}`} />
              <span className="pill-text">
                {backend === "online"
                  ? "API connected"
                  : backend === "offline"
                  ? "API offline"
                  : "Checking…"}
              </span>
            </div>
            <button
              className="theme-toggle"
              onClick={() => setTheme(isDark ? "light" : "dark")}
              aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
              title={isDark ? "Switch to light theme" : "Switch to dark theme"}
            >
              {isDark ? <IconSun /> : <IconMoon />}
            </button>
          </div>
        </header>

        <main className="content">
          {view === "dashboard" && <Dashboard goTo={setView} />}
          {view === "find" && <FindSchemes />}
          {view === "schemes" && <Schemes />}
          {view === "documents" && <Documents />}
          {view === "ask" && <AskAI />}
        </main>
      </div>
    </div>
  );
}
