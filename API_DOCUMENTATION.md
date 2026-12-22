# API_DOCUMENTATION.md — SchemeSetu Backend

Base URL: `http://localhost:8080` (configurable via `SERVER_PORT`).

All `/api/**` routes allow CORS from `app.cors.allowed-origins`
(default `http://localhost:5173`). JSON is produced/consumed as UTF-8.

Error shape is usually `{"error": "…"}` or `{"success": false, "error": "…"}`.

---

## Health

### `GET /api/status`
Plain text: `Government Scheme RAG System is Running Successfully!`

### `GET /`
Plain text welcome message.

---

## Recommendations (AI — requires `GOOGLE_API_KEY`)

### `POST /api/recommendations/form`
Analyze a manually entered profile.

**Body** (JSON):

```json
{
  "fullName": "Ramesh Kumar",
  "age": 45,
  "gender": "Male",
  "state": "Uttar Pradesh",
  "district": "Lucknow",
  "occupation": "Farmer",
  "annualFamilyIncome": 120000,
  "category": "OBC",
  "area": "Rural",
  "isFarmer": true,
  "disabilityStatus": false,
  "hasAgriculturalLand": true,
  "isBpl": "unknown",
  "hasExistingLpgConnection": "unknown",
  "ayushmanBeneficiaryStatus": "unknown"
}
```

Required by controller: `age`, `state`, `occupation`, `annualFamilyIncome`.

**200 response:**

```json
{
  "success": true,
  "profile": { "…": "echo of submitted profile" },
  "totalRecommendations": 2,
  "recommendations": [
    {
      "schemeName": "Pradhan Mantri Awas Yojana - Gramin",
      "status": "NEEDS_MORE_INFORMATION",
      "reason": "…",
      "missingInformation": "…",
      "description": "…",
      "benefits": "…",
      "eligibility": "…",
      "officialWebsite": "https://pmayg.nic.in/",
      "notice": "This is a preliminary assessment…",
      "nextStep": "Check the official scheme eligibility requirements…"
    }
  ]
}
```

Status values: `ELIGIBLE`, `NEEDS_MORE_INFORMATION`
(`NOT_ELIGIBLE` schemes are filtered out server-side).

**400:** missing required fields → `{success:false,error}`.
**500:** Gemini failure → `{success:false,error}`.

### `POST /api/recommendations/analyze`
Upload a profile PDF (multipart). Field name: `file`.

Pipeline: PDFBox extract → chunk → store `document_chunks` → Gemini profile
extraction → eligibility analysis.

**200 response:**

```json
{
  "success": true,
  "documentId": "uuid",
  "fileName": "profile.pdf",
  "profile": { "fullName": "…", "age": 45, "…": "…" },
  "totalRecommendations": 2,
  "recommendations": [ "… same shape as /form …" ]
}
```

**400:** empty file, non-PDF, unreadable text, extraction failure.
**413:** file > 20 MB.

### `POST /api/recommendations/from-document?fileName=…`
Re-run profile extraction + eligibility for an **already stored**
fileName (must match `document_chunks.file_name` exactly, e.g.
`<uuid>_profile.pdf`). Returns `{fileName, profile (JSON string),
totalRecommendations, recommendations}`.

---

## Documents / chunks

### `POST /api/documents/upload`
Multipart `file` (PDF). Extract → chunk → save only (no AI).

**200:** `{message, fileName, totalCharacters, totalChunks, chunkPreview[≤3]}`

### `GET /api/documents/chunks`
All chunks: `[{id, fileName, chunkNumber, content}]`.

### `GET /api/documents/chunks/{id}`
Single chunk or 404.

### `GET /api/documents/search?keyword=…`
Chunks whose content contains keyword (case-insensitive).

### `GET /api/documents/by-filename?fileName=…`
All chunks for a file.

### `DELETE /api/documents/chunks/{id}`
Delete one chunk → `"Document chunk deleted successfully."` or 404.

### `DELETE /api/documents/delete-by-filename?fileName=…`
Delete all chunks of a file → message or 404.

---

## Schemes catalog

### `GET /api/schemes`
All schemes: `[{id, schemeName, description, eligibility, benefits,
officialWebsite}]`.

### `GET /api/schemes/{id}`
One scheme or 404.

### `GET /api/schemes/search?keyword=…`
Matches schemeName OR description OR eligibility (case-insensitive,
deduped).

### `POST /api/schemes`
Create scheme. Body = `GovernmentScheme` JSON; `@NotBlank` on
schemeName/description/eligibility/benefits. → 201.

### `PUT /api/schemes/{id}`
Update (all fields replaced). → 200 or 404.

### `DELETE /api/schemes/{id}`
→ 204 or 404.

---

## AI utilities (require `GOOGLE_API_KEY`)

### `GET /api/ai/ask?question=…`
Keyword-retrieve up to 5 chunks → Gemini answer.
`{"question": "…", "answer": "…"}`. If no chunks match:
`"Uploaded documents mein is question se related information nahi mili…"`.

### `GET /api/ai/test?question=…`
Gemini smoke test with canned PM-Kisan context.
`{"question","answer"}`.

### `GET /api/profile/extract?fileName=…`
`{"profile": "<json string>"}` — extracted profile for stored file.

---

## Static

### `GET /upload.html`
Minimal PDF upload form posting to `/api/documents/upload`
(same-origin, useful for backend-only testing).

---

## Notes for frontend integration

- The React app uses `src/api.js`; every method above is wrapped there.
- Recommendation endpoints are **slow** (one Gemini call per scheme ≈ 3+
  calls, sequential). Expect multi-second responses; UI shows a spinner.
- No pagination anywhere — `findAll()` is used; fine at current data size.
