import { useEffect, useState } from "react";
import { api } from "../api";
import { friendlyError } from "../utils";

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

function IconExternal() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <path d="M15 3h6v6M10 14L21 3" />
    </svg>
  );
}

function BridgeIllustration() {
  return (
    <svg
      className="hero-bridge"
      width="340"
      height="150"
      viewBox="0 0 340 150"
      fill="none"
      aria-hidden="true"
    >
      {/* arc of the bridge */}
      <path
        d="M20 110 Q170 20 320 110"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* deck line */}
      <path
        d="M20 110 H320"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.55"
      />
      {/* piers */}
      <path d="M95 96 V124 M170 82 V124 M245 96 V124" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
      {/* water hints */}
      <path d="M30 132 q10 -6 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" opacity="0.35" />
      {/* endpoints */}
      <circle cx="20" cy="110" r="5" fill="currentColor" />
      <circle cx="320" cy="110" r="5" fill="currentColor" />
      <text x="20" y="86" fill="currentColor" fontSize="13" fontWeight="700" textAnchor="middle" fontFamily="Manrope, sans-serif">You</text>
      <text x="320" y="86" fill="currentColor" fontSize="13" fontWeight="700" textAnchor="middle" fontFamily="Manrope, sans-serif">Schemes</text>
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
  const [documents, setDocuments] = useState(null);
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState(null);

  const load = async () => {
    setSchemes(null);
    setDocuments(null);
    setError("");
    try {
      const [s, c] = await Promise.all([api.listSchemes(), api.listChunks()]);
      setSchemes(s);
      setDocuments(c);
    } catch (err) {
      setError(friendlyError(err));
      setSchemes([]);
      setDocuments([]);
    }
  };

  useEffect(() => {
    let cancelled = false;
    Promise.all([api.listSchemes(), api.listChunks()])
      .then(([s, c]) => {
        if (cancelled) return;
        setSchemes(s);
        setDocuments(c);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(friendlyError(err));
        setSchemes([]);
        setDocuments([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const schemeList = Array.isArray(schemes) ? schemes : [];
  const docNames = Array.isArray(documents)
    ? [...new Set(documents.map((c) => c.fileName))]
    : [];

  return (
    <div>
      <div className="hero-strip">
        <div className="hero-text">
          <h1>Your bridge to government schemes</h1>
          <p>
            SchemeSetu checks your profile against welfare schemes across
            India and shows what you may qualify for — with reasons and
            official links to apply.
          </p>
          <div className="actions">
            <button
              className="btn btn-lg btn-hero-primary"
              onClick={() => goTo("find")}
            >
              Find my schemes
            </button>
            <button
              className="btn btn-lg btn-hero-secondary"
              onClick={() => goTo("find", "pdf")}
            >
              Upload a PDF
            </button>
          </div>
        </div>
        <BridgeIllustration />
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

      <div className="card">
        <h3 className="card-title">Schemes you can check</h3>
        <p className="card-sub">
          Live from the scheme catalog — pick one to see eligibility and
          benefits.
        </p>
        {schemes === null ? (
          <div className="scheme-list">
            {[0, 1, 2].map((i) => (
              <div key={i} className="scheme-row">
                <div className="row-main">
                  <div className="skeleton" style={{ height: 18, width: "45%", marginBottom: 8 }} />
                  <div className="skeleton" style={{ height: 14, width: "80%" }} />
                </div>
              </div>
            ))}
          </div>
        ) : schemeList.length === 0 ? (
          <div className="empty-state">
            <div className="icon"><IconFile /></div>
            <h3>No schemes in the catalog yet</h3>
            <p>
              The scheme database is empty. Start the backend so the seed
              data loads, then try again.
            </p>
            <button className="btn btn-secondary" onClick={load}>
              Retry
            </button>
          </div>
        ) : (
          <div className="scheme-list">
            {schemeList.map((scheme) => {
              const isOpen = expanded === scheme.id;
              return (
                <div className="scheme-row" key={scheme.id}>
                  <div className="row-main">
                    <h3>{scheme.schemeName}</h3>
                    <p className="row-desc">{scheme.description}</p>
                    {isOpen && (
                      <div style={{ marginTop: 12 }}>
                        <div className="result-detail" style={{ marginBottom: 8 }}>
                          <strong>Eligibility</strong>
                          <p>{scheme.eligibility}</p>
                        </div>
                        <div className="result-detail">
                          <strong>Benefits</strong>
                          <p>{scheme.benefits}</p>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="row" style={{ flexShrink: 0 }}>
                    {scheme.officialWebsite && (
                      <a
                        className="btn btn-ghost btn-sm"
                        href={scheme.officialWebsite}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Website <IconExternal />
                      </a>
                    )}
                    <button
                      className="expand-btn"
                      onClick={() =>
                        setExpanded(isOpen ? null : scheme.id)
                      }
                      aria-expanded={isOpen}
                    >
                      {isOpen ? "Hide" : "View details"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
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
              <h4>{step.title}</h4>
              <p>{step.text}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="card mt-16">
        <h3 className="card-title">Recent documents</h3>
        <p className="card-sub">
          PDFs uploaded for chunking and profile extraction.
        </p>
        {documents === null ? (
          <div className="skeleton" style={{ height: 120 }} />
        ) : docNames.length === 0 ? (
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
                {docNames.slice(0, 8).map((fileName) => {
                  const fileChunks = documents.filter(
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
