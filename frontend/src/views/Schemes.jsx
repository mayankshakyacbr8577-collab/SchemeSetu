import { useEffect, useState } from "react";
import { api } from "../api";

export default function Schemes() {
  const [schemes, setSchemes] = useState(null);
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState(null);

  const load = async (search) => {
    setLoading(true);
    setError("");
    try {
      const data = search
        ? await api.searchSchemes(search)
        : await api.listSchemes();
      setSchemes(data);
    } catch (err) {
      setError(err.message);
      setSchemes([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSearch = (e) => {
    e.preventDefault();
    load(keyword.trim());
  };

  return (
    <div>
      <div className="page-header">
        <h1>Scheme Catalog</h1>
        <p>
          All government schemes stored in the database. Search by name,
          description or eligibility text.
        </p>
      </div>

      <div className="card">
        <form onSubmit={onSearch} className="row" style={{ marginBottom: 16 }}>
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Search schemes…"
            style={{
              flex: 1,
              background: "var(--bg-raised)",
              border: "1px solid var(--border-strong)",
              color: "var(--text)",
              fontFamily: "inherit",
              fontSize: 13.5,
              padding: "9px 12px",
              borderRadius: "var(--radius-sm)",
              outline: "none",
            }}
          />
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? <span className="spinner" /> : "Search"}
          </button>
          {keyword && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setKeyword("");
                load("");
              }}
            >
              Clear
            </button>
          )}
        </form>

        {error && <div className="alert alert-error">{error}</div>}

        {schemes === null || loading ? (
          <div className="scheme-grid">
            {[0, 1, 2].map((i) => (
              <div key={i} className="skeleton" style={{ height: 180 }} />
            ))}
          </div>
        ) : schemes.length === 0 ? (
          <div className="empty-state">
            <div className="icon">🏛️</div>
            <h3>No schemes found</h3>
            <p>Try a different search keyword.</p>
          </div>
        ) : (
          <div className="scheme-grid">
            {schemes.map((scheme) => (
              <article className="scheme-card" key={scheme.id}>
                <div className="row-between">
                  <span className="badge badge-neutral">ID {scheme.id}</span>
                  <button
                    className="expand-btn"
                    onClick={() =>
                      setExpanded(expanded === scheme.id ? null : scheme.id)
                    }
                  >
                    {expanded === scheme.id ? "Hide ▴" : "Details ▾"}
                  </button>
                </div>
                <h3>{scheme.schemeName}</h3>
                <p className="scheme-desc">{scheme.description}</p>
                {expanded === scheme.id && (
                  <>
                    <div className="result-detail">
                      <strong>Eligibility</strong>
                      <p>{scheme.eligibility}</p>
                    </div>
                    <div className="result-detail">
                      <strong>Benefits</strong>
                      <p>{scheme.benefits}</p>
                    </div>
                  </>
                )}
                {scheme.officialWebsite && (
                  <a
                    className="btn btn-secondary btn-sm"
                    href={scheme.officialWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ alignSelf: "flex-start" }}
                  >
                    Official website ↗
                  </a>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
