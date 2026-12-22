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
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="9" rx="1.5" />
      <rect x="14" y="3" width="7" height="5" rx="1.5" />
      <rect x="14" y="12" width="7" height="9" rx="1.5" />
      <rect x="3" y="16" width="7" height="5" rx="1.5" />
    </svg>
  );
}

function IconSearch() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.3-4.3" />
    </svg>
  );
}

function IconLayers() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2L2 7l10 5 10-5-10-5z" />
      <path d="M2 17l10 5 10-5" />
      <path d="M2 12l10 5 10-5" />
    </svg>
  );
}

function IconDoc() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
    </svg>
  );
}

function IconChat() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}

export default function App() {
  const [view, setView] = useState("dashboard");
  const [backend, setBackend] = useState("checking"); // checking | online | offline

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

  const current = VIEWS.find((v) => v.id === view) || VIEWS[0];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-mark">S</div>
          <div className="brand-name">
            Scheme<span>Setu</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section">Platform</div>
          {VIEWS.map((v) => (
            <button
              key={v.id}
              className={`nav-item ${view === v.id ? "active" : ""}`}
              onClick={() => setView(v.id)}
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
          <div>
            <div className="topbar-title">{current.title}</div>
            <div className="topbar-sub">{current.sub}</div>
          </div>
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
            {backend === "online"
              ? "API connected"
              : backend === "offline"
              ? "API offline"
              : "Checking…"}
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
