const API_BASE =
  import.meta.env.VITE_API_URL || "http://localhost:8080";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, options);

  // Some endpoints return plain text / empty bodies
  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      (data && typeof data === "object" && (data.error || data.message)) ||
      `Request failed (${response.status})`;
    throw new Error(message);
  }

  return data;
}

export const api = {
  status: () => request("/api/status"),

  listSchemes: () => request("/api/schemes"),
  searchSchemes: (keyword) =>
    request(`/api/schemes/search?keyword=${encodeURIComponent(keyword)}`),
  getScheme: (id) => request(`/api/schemes/${id}`),

  listChunks: () => request("/api/documents/chunks"),
  searchChunks: (keyword) =>
    request(`/api/documents/search?keyword=${encodeURIComponent(keyword)}`),
  chunksByFile: (fileName) =>
    request(
      `/api/documents/by-filename?fileName=${encodeURIComponent(fileName)}`
    ),
  deleteChunk: (id) =>
    request(`/api/documents/chunks/${id}`, { method: "DELETE" }),
  deleteChunksByFile: (fileName) =>
    request(
      `/api/documents/delete-by-filename?fileName=${encodeURIComponent(fileName)}`,
      { method: "DELETE" }
    ),
  uploadDocument: (file) => {
    const formData = new FormData();
    formData.append("file", file);
    return request("/api/documents/upload", {
      method: "POST",
      body: formData,
    });
  },

  analyzeForm: (profile) =>
    request("/api/recommendations/form", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
    }),
  analyzePdf: (file) => {
    const formData = new FormData();
    formData.append("file", file);
    return request("/api/recommendations/analyze", {
      method: "POST",
      body: formData,
    });
  },

  askAI: (question) =>
    request(`/api/ai/ask?question=${encodeURIComponent(question)}`),
  testGroq: (question) =>
    request(`/api/ai/test?question=${encodeURIComponent(question)}`),
};
