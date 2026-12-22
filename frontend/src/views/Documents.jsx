import { useEffect, useMemo, useRef, useState } from "react";
import { api } from "../api";
import { formatBytes } from "../utils";

export default function Documents() {
  const [chunks, setChunks] = useState(null);
  const [keyword, setKeyword] = useState("");
  const [searching, setSearching] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [expandedFile, setExpandedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const fileRef = useRef(null);

  const load = async () => {
    try {
      setChunks(await api.listChunks());
    } catch (err) {
      setError(err.message);
      setChunks([]);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const documents = useMemo(() => {
    if (!Array.isArray(chunks)) return [];
    const map = new Map();
    for (const c of chunks) {
      if (!map.has(c.fileName)) map.set(c.fileName, []);
      map.get(c.fileName).push(c);
    }
    return [...map.entries()]
      .map(([fileName, list]) => ({
        fileName,
        count: list.length,
        chunks: list.sort(
          (a, b) => (a.chunkNumber || 0) - (b.chunkNumber || 0)
        ),
      }))
      .sort((a, b) => b.count - a.count);
  }, [chunks]);

  const runSearch = async (e) => {
    e.preventDefault();
    const q = keyword.trim();
    if (!q) {
      load();
      return;
    }
    setSearching(true);
    setError("");
    try {
      setChunks(await api.searchChunks(q));
    } catch (err) {
      setError(err.message);
    } finally {
      setSearching(false);
    }
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    setNotice("");
    try {
      const data = await api.uploadDocument(file);
      setNotice(
        `Uploaded ${data.fileName}: ${data.totalChunks} chunks saved (${data.totalCharacters} characters).`
      );
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const toggleFile = async (fileName) => {
    if (expandedFile === fileName) {
      setExpandedFile(null);
      setPreview(null);
      return;
    }
    setExpandedFile(fileName);
    setPreview(null);
    try {
      const list = await api.chunksByFile(fileName);
      setPreview(list);
    } catch {
      setPreview([]);
    }
  };

  const deleteFile = async (fileName) => {
    if (!window.confirm(`Delete all chunks for "${fileName}"?`)) return;
    try {
      await api.deleteChunksByFile(fileName);
      setNotice(`Deleted all chunks for ${fileName}.`);
      setExpandedFile(null);
      setPreview(null);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Documents</h1>
        <p>
          PDFs ingested into the system are split into text chunks and
          stored in MySQL for retrieval and profile extraction.
        </p>
      </div>

      <div className="card">
        <div className="row-between mb-16">
          <h3 className="card-title" style={{ margin: 0 }}>
            Ingested documents
          </h3>
          <div className="row">
            <form onSubmit={runSearch} className="row">
              <input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Search chunk content…"
                style={{
                  background: "var(--bg-raised)",
                  border: "1px solid var(--border-strong)",
                  color: "var(--text)",
                  fontFamily: "inherit",
                  fontSize: 13,
                  padding: "7px 11px",
                  borderRadius: "var(--radius-sm)",
                  outline: "none",
                  width: 220,
                }}
              />
              <button type="submit" className="btn btn-secondary btn-sm" disabled={searching}>
                {searching ? <span className="spinner" /> : "Search"}
              </button>
            </form>
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,application/pdf"
              style={{ display: "none" }}
              onChange={handleUpload}
            />
            <button
              className="btn btn-primary btn-sm"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
            >
              {uploading ? <><span className="spinner" /> Uploading…</> : "Upload PDF"}
            </button>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {notice && <div className="alert alert-success">{notice}</div>}
        {keyword && (
          <div className="alert alert-info">
            Showing chunks matching “{keyword}”.{" "}
            <button className="expand-btn" onClick={() => { setKeyword(""); load(); }}>
              Show all
            </button>
          </div>
        )}

        {chunks === null ? (
          <div className="skeleton" style={{ height: 160 }} />
        ) : documents.length === 0 ? (
          <div className="empty-state">
            <div className="icon">📂</div>
            <h3>No documents stored</h3>
            <p>
              Upload a PDF above, or analyze a profile PDF from the Find
              Schemes page.
            </p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>File name</th>
                  <th>Chunks</th>
                  <th>Size (approx)</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {documents.map((doc) => {
                  const chars = doc.chunks.reduce(
                    (sum, c) => sum + (c.content?.length || 0),
                    0
                  );
                  const isOpen = expandedFile === doc.fileName;
                  return (
                    <tr key={doc.fileName}>
                      <td className="mono">{doc.fileName}</td>
                      <td>{doc.count}</td>
                      <td className="muted small">{formatBytes(chars)}</td>
                      <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                        <button className="expand-btn" onClick={() => toggleFile(doc.fileName)}>
                          {isOpen ? "Hide ▴" : "Preview ▾"}
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          style={{ marginLeft: 10 }}
                          onClick={() => deleteFile(doc.fileName)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {expandedFile && (
          <div className="mt-16">
            <h4 className="card-title">Chunks — {expandedFile}</h4>
            {preview === null ? (
              <div className="skeleton" style={{ height: 80 }} />
            ) : preview.length === 0 ? (
              <p className="muted small">No chunks found.</p>
            ) : (
              preview.map((chunk) => (
                <div className="result-detail" key={chunk.id} style={{ marginBottom: 8 }}>
                  <strong>Chunk #{chunk.chunkNumber} · ID {chunk.id}</strong>
                  <p>{chunk.content}</p>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
