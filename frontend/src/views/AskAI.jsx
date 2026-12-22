import { useState } from "react";
import { api } from "../api";

export default function AskAI() {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState(null);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);

  const ask = async (e) => {
    e.preventDefault();
    const q = question.trim();
    if (!q || loading) return;
    setLoading(true);
    setError("");
    setAnswer(null);
    try {
      const data = await api.askAI(q);
      setAnswer(data.answer);
      setHistory((prev) => [{ q, a: data.answer }, ...prev].slice(0, 10));
      setQuestion("");
    } catch (err) {
      setError(err.message);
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
          retrieved from the database and answered by Groq.
        </p>
      </div>

      <div className="card">
        <form onSubmit={ask} className="chat-input-row">
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="e.g. What are the eligibility criteria in the uploaded document?"
            disabled={loading}
          />
          <button type="submit" className="btn btn-primary" disabled={loading || !question.trim()}>
            {loading ? <span className="spinner" /> : "Ask"}
          </button>
        </form>

        {error && <div className="alert alert-error">{error}</div>}
        {!error && (
          <div className="alert alert-info" style={{ marginTop: 14 }}>
            Answers are grounded only in uploaded document chunks. Upload
            scheme PDFs from the Documents page first.
          </div>
        )}

        {answer && (
          <div className="chat-answer mt-16">
            <div className="q">Q: {history[0]?.q}</div>
            {answer}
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
