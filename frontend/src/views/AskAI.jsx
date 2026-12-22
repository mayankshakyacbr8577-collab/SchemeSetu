import { useState } from "react";
import { api } from "../api";
import { friendlyError } from "../utils";

function IconAlert() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v4M12 16h.01" />
    </svg>
  );
}

function IconChat() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}

export default function AskAI() {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState(null);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);

  const ask = async (e, q) => {
    e?.preventDefault();
    const questionText = (q ?? question).trim();
    if (!questionText || loading) return;
    setLoading(true);
    setError("");
    setAnswer(null);
    try {
      const data = await api.askAI(questionText);
      setAnswer(data.answer);
      setHistory((prev) => [{ q: questionText, a: data.answer }, ...prev].slice(0, 10));
      setQuestion("");
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Ask AI</h1>
        <p>
          Ask questions about uploaded documents. Relevant chunks are
          retrieved from the database and answered by the AI assistant.
        </p>
      </div>

      <div className="card">
        <form onSubmit={ask} className="chat-input-row">
          <input
            className="input"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="e.g. What are the eligibility criteria in the uploaded document?"
            disabled={loading}
            aria-label="Ask a question about your documents"
          />
          <button type="submit" className="btn btn-primary" disabled={loading || !question.trim()}>
            {loading ? <><span className="spinner" /> Asking…</> : "Ask"}
          </button>
        </form>

        {error && (
          <div className="alert alert-error">
            <IconAlert />
            <span className="alert-body">
              {error}{" "}
              {question.trim() && (
                <button className="expand-btn" onClick={(e) => ask(e)}>
                  Retry
                </button>
              )}
            </span>
          </div>
        )}
        {!error && (
          <div className="alert alert-info" style={{ marginTop: 14 }}>
            <span className="alert-body">
              Answers are grounded only in uploaded document chunks. Upload
              scheme PDFs from the Documents page first.
            </span>
          </div>
        )}

        {loading && (
          <div className="analysis-status">
            <span className="spinner" />
            <div>
              <h4>Searching your documents…</h4>
              <p>
                Retrieving relevant chunks and generating an answer. This
                usually takes a few seconds.
              </p>
            </div>
          </div>
        )}

        {answer && !loading && (
          <div className="chat-answer mt-16">
            <div className="q">Q: {history[0]?.q}</div>
            {answer}
          </div>
        )}

        {!loading && !answer && !error && history.length === 0 && (
          <div className="empty-state" style={{ paddingTop: 32, paddingBottom: 32 }}>
            <div className="icon"><IconChat /></div>
            <h3>Ask about your documents</h3>
            <p>
              Try questions like “What income limit applies?” or “Which
              documents mention farmers?”.
            </p>
          </div>
        )}

        {history.length > 1 && (
          <div className="mt-16">
            <h4 className="card-title">Recent questions</h4>
            {history.slice(1).map((item, i) => (
              <div className="result-detail" key={i} style={{ marginBottom: 8 }}>
                <strong>{item.q}</strong>
                <p>{item.a}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
