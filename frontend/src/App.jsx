import { useEffect, useState } from "react";
import { api } from "./api";
import Dashboard from "./views/Dashboard";
import FindSchemes from "./views/FindSchemes";
import Schemes from "./views/Schemes";
import Documents from "./views/Documents";
import AskAI from "./views/AskAI";

const VIEWS = [
  { id: "dashboard", label: "Overview" },
  { id: "find", label: "Find Schemes" },
  { id: "schemes", label: "Scheme Catalog" },
  { id: "documents", label: "Documents" },
  { id: "ask", label: "Ask AI" },
];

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
  const [findTab, setFindTab] = useState("manual");
  const [backend, setBackend] = useState("checking"); // checking | online | offline
  const [theme, setTheme] = useState(readTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // storage unavailable — theme still applies for this session
    }
  }, [theme]);

  const checkBackend = async () => {
    setBackend("checking");
    try {
      await api.status();
      setBackend("online");
    } catch {
      setBackend("offline");
    }
  };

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

  const navigate = (id, tab) => {
    setView(id);
    if (id === "find" && tab) setFindTab(tab);
  };

  const isDark = theme === "dark";
  const offline = backend === "offline";

  return (
    <>
      <header className="topbar">
        <div className="topbar-row">
          <div className="brand">
            Scheme<span>Setu</span>
          </div>

          <nav className="topnav" aria-label="Main navigation">
            {VIEWS.map((v) => (
              <button
                key={v.id}
                className={`nav-link ${view === v.id ? "active" : ""}`}
                onClick={() => navigate(v.id)}
                aria-current={view === v.id ? "page" : undefined}
              >
                {v.label}
              </button>
            ))}
          </nav>

          <div className="topbar-right">
            {offline ? (
              <button
                className="status-pill is-button"
                onClick={checkBackend}
                title="Backend unreachable — click to retry"
              >
                <span className="status-dot offline" />
                <span className="pill-text">API offline — Retry</span>
              </button>
            ) : (
              <div
                className="status-pill"
                title={
                  backend === "online"
                    ? "Backend API is reachable"
                    : "Checking backend…"
                }
              >
                <span className={`status-dot ${backend}`} />
                <span className="pill-text">
                  {backend === "online" ? "API connected" : "Checking…"}
                </span>
              </div>
            )}
            <button
              className="theme-toggle"
              onClick={() => setTheme(isDark ? "light" : "dark")}
              aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
              title={isDark ? "Switch to light theme" : "Switch to dark theme"}
            >
              {isDark ? <IconSun /> : <IconMoon />}
            </button>
          </div>
        </div>
      </header>

      <main className="content">
        {view === "dashboard" && <Dashboard goTo={navigate} />}
        {view === "find" && <FindSchemes initialTab={findTab} />}
        {view === "schemes" && <Schemes />}
        {view === "documents" && <Documents />}
        {view === "ask" && <AskAI />}
      </main>

      <footer className="page-footer">
        SchemeSetu is not an official government service. All results are
        preliminary assessments and do not guarantee eligibility or
        approval — always confirm with the relevant government department.
      </footer>
    </>
  );
}
