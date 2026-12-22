import { useEffect, useState } from "react";
import { api } from "../api";

function IconFile() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
    </svg>
  );
}

function IconAlert() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v4M12 16h.01" />
    </svg>
  );
}

const STEPS = [
  {
    title: "Share your profile",
    text: "Fill in a short form or upload a profile PDF. Only the details needed for eligibility are used.",
  },
  {
    title: "AI evaluates every scheme",
    text: "Your profile is checked against the scheme catalog to produce a preliminary eligibility assessment.",
  },
  {
    title: "Review matches & apply",
    text: "See why each scheme matched, what's missing, and link out to the official portal to apply.",
  },
];

export default function Dashboard({ goTo }) {
  const [schemes, setSchemes] = useState(null);
  const [chunks, setChunks] = useState(null);
  const [error, setError] = useState("");

  const load = async () => {
    setSchemes(null);
    setChunks(null);
    setError("");
    try {
      const [s, c] = await Promise.all([api.listSchemes(), api.listChunks()]);
      setSchemes(s);
      setChunks(c);
    } catch (err) {
      setError(err.message);
      setSchemes([]);
      setChunks([]);
    }
  };

  useEffect(() => {
    let cancelled = false;
    Promise.all([api.listSchemes(), api.listChunks()])
      .then(([s, c]) => {
        if (cancelled) return;
        setSchemes(s);
        setChunks(c);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message);
        setSchemes([]);
        setChunks([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const schemeCount = Array.isArray(schemes) ? schemes.length : null;
  const chunkCount = Array.isArray(chunks) ? chunks.length : null;

  const documents = Array.isArray(chunks)
    ? [...new Set(chunks.map((c) => c.fileName))]
    : [];

  return (
    <div>
      <div className="hero-strip">
        <div>
          <h1>Find schemes you may qualify for</h1>
          <p>
            SchemeSetu evaluates your profile against the scheme catalog
            using AI and returns preliminary eligibility assessments with
            official links.
          </p>
        </div>
        <div className="actions">
          <button className="btn btn-primary btn-lg" onClick={() => goTo("find")}>
            Find My Schemes
          </button>
          <button className="btn btn-secondary btn-lg" onClick={() => goTo("schemes")}>
            Browse Schemes
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <IconAlert />
          <span className="alert-body">
            {error}{" "}
            <button className="expand-btn" onClick={load}>
              Retry
            </button>
          </span>
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Schemes in catalog</div>
          <div className="stat-value">
            {schemeCount === null ? (
              <span className="skeleton" style={{ width: 48, height: 30, display: "inline-block" }} />
            ) : (
              schemeCount
            )}
          </div>
          <div className="stat-hint">Government welfare schemes to check</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Documents ingested</div>
          <div className="stat-value">
            {chunks === null ? (
              <span className="skeleton" style={{ width: 48, height: 30, display: "inline-block" }} />
            ) : (
              documents.length
            )}
          </div>
          <div className="stat-hint">Unique PDFs stored for retrieval</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Text chunks</div>
          <div className="stat-value">
            {chunkCount === null ? (
              <span className="skeleton" style={{ width: 48, height: 30, display: "inline-block" }} />
            ) : (
              chunkCount
            )}
          </div>
          <div className="stat-hint">Used for profile extraction & Q&A</div>
        </div>
      </div>

      <div className="card mt-16">
        <h3 className="card-title">How it works</h3>
        <p className="card-sub">
          Three simple steps from your details to eligible schemes.
        </p>
        <div className="steps-grid">
          {STEPS.map((step, i) => (
            <div className="step-card" key={step.title}>
              <div className="step-num">{i + 1}</div>
              <div>
                <h4>{step.title}</h4>
                <p>{step.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card mt-16">
        <h3 className="card-title">Recent documents</h3>
        <p className="card-sub">
          PDFs uploaded for chunking and profile extraction.
        </p>
        {chunks === null ? (
          <div className="skeleton" style={{ height: 120 }} />
        ) : documents.length === 0 ? (
          <div className="empty-state">
            <div className="icon"><IconFile /></div>
            <h3>No documents yet</h3>
            <p>
              Upload a profile PDF from the Find Schemes page, or ingest
              scheme documents from the Documents page.
            </p>
            <button className="btn btn-primary" onClick={() => goTo("find")}>
              Go to Find Schemes
            </button>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>File</th>
                  <th>Chunks</th>
                  <th>Chunk range</th>
                </tr>
              </thead>
              <tbody>
                {documents.slice(0, 8).map((fileName) => {
                  const fileChunks = chunks.filter(
                    (c) => c.fileName === fileName
                  );
                  const numbers = fileChunks
                    .map((c) => c.chunkNumber || 0)
                    .filter(Boolean);
                  const min = numbers.length ? Math.min(...numbers) : "–";
                  const max = numbers.length ? Math.max(...numbers) : "–";
                  return (
                    <tr key={fileName}>
                      <td className="mono">{fileName}</td>
                      <td>{fileChunks.length}</td>
                      <td className="muted small">
                        #{min} – #{max}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
