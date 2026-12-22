import { useEffect, useState } from "react";
import { api } from "../api";

export default function Dashboard({ goTo }) {
  const [schemes, setSchemes] = useState(null);
  const [chunks, setChunks] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.listSchemes(), api.listChunks()])
      .then(([s, c]) => {
        setSchemes(s);
        setChunks(c);
      })
      .catch((err) => setError(err.message));
  }, []);

  const schemeCount = Array.isArray(schemes) ? schemes.length : null;
  const chunkCount = Array.isArray(chunks) ? chunks.length : null;

  const documents = Array.isArray(chunks)
    ? [...new Set(chunks.map((c) => c.fileName))]
    : [];

  return (
    <div>
      <div className="page-header">
        <h1>Overview</h1>
        <p>
          AI-powered discovery of Indian government welfare schemes.
          Enter a profile manually or upload a PDF to get eligibility
          recommendations.
        </p>
      </div>

      <div className="hero-strip">
        <div>
          <h1>Find schemes you may qualify for</h1>
          <p>
            SchemeSetu evaluates your profile against the scheme
            catalog using Groq AI and returns preliminary eligibility
            assessments with official links.
          </p>
        </div>
        <div className="actions">
          <button className="btn btn-primary" onClick={() => goTo("find")}>
            Find My Schemes
          </button>
          <button className="btn btn-secondary" onClick={() => goTo("schemes")}>
            Browse Schemes
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Schemes in catalog</div>
          <div className="stat-value">
            {schemeCount === null ? <span className="skeleton" style={{ width: 48, height: 30, display: "inline-block" }} /> : schemeCount}
          </div>
          <div className="stat-hint">Seeded government welfare schemes</div>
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
          <div className="stat-hint">Unique PDFs stored as text chunks</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Text chunks</div>
          <div className="stat-value">
            {chunkCount === null ? <span className="skeleton" style={{ width: 48, height: 30, display: "inline-block" }} /> : chunkCount}
          </div>
          <div className="stat-hint">Used for retrieval & profile extraction</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">AI provider</div>
          <div className="stat-value" style={{ fontSize: 18, paddingTop: 6 }}>
            Groq
          </div>
          <div className="stat-hint">LLM powering eligibility analysis</div>
        </div>
      </div>

      <div className="card mt-16">
        <h3 className="card-title">Recent documents</h3>
        <p className="card-sub">
          PDFs uploaded for chunking and profile extraction.
        </p>
        {documents.length === 0 ? (
          <div className="empty-state">
            <div className="icon">📄</div>
            <h3>No documents yet</h3>
            <p>
              Upload a profile PDF from the Find Schemes page to get
              started.
            </p>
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
