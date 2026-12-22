import { useEffect, useState } from "react";
import { api } from "../api";
import { friendlyError } from "../utils";

function IconSearch() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.3-4.3" />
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
      setError(friendlyError(err));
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
        <form onSubmit={onSearch} className="row mb-16">
          <input
            className="input"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Search schemes by name, benefit or eligibility…"
            aria-label="Search schemes"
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

        {error && (
          <div className="alert alert-error">
            <IconAlert />
            <span className="alert-body">
              {error}{" "}
              <button className="expand-btn" onClick={() => load(keyword.trim())}>
                Retry
              </button>
            </span>
          </div>
        )}

        {schemes === null || loading ? (
          <div className="scheme-grid">
            {[0, 1, 2].map((i) => (
              <div key={i} className="skeleton" style={{ height: 180 }} />
            ))}
          </div>
        ) : schemes.length === 0 ? (
          <div className="empty-state">
            <div className="icon"><IconSearch /></div>
            <h3>No schemes found</h3>
            <p>
              {keyword
                ? `Nothing matched “${keyword}”. Try a shorter or different keyword.`
                : "The scheme catalog is empty."}
            </p>
            {keyword && (
              <button
                className="btn btn-secondary"
                onClick={() => {
                  setKeyword("");
                  load("");
                }}
              >
                Show all schemes
              </button>
            )}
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
                    aria-expanded={expanded === scheme.id}
                  >
                    {expanded === scheme.id ? "Hide details" : "View details"}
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
                    Official website <IconExternal />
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
