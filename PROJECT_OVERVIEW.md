# PROJECT_OVERVIEW.md — SchemeSetu

## What it does

SchemeSetu is a web application that recommends **Indian government welfare
schemes** to citizens based on their personal profile. It targets schemes
such as PMAY-Gramin (housing), PM Ujjwala Yojana (LPG), and Ayushman Bharat
PM-JAY (health insurance) — the catalog lives in the database and is seeded
on first run.

Despite the name "RPA project", there is **no robotic/UI automation**. The
"RAG" component is retrieval-augmented generation: uploaded PDFs are
chunked, stored, and retrieved by keyword to ground Gemini LLM answers.

## Problem solved

Government scheme information is scattered across portals with complex
eligibility rules. SchemeSetu gives a citizen a single preliminary answer:
"based on what you told us, these schemes may apply to you, here's why,
here's what info is missing, and here's the official link."

## User-facing features (implemented)

| Feature | Status | Notes |
|---|---|---|
| Manual profile form → AI eligibility check | ✅ Working* | 15 fields; requires `GOOGLE_API_KEY` |
| PDF profile upload → text extraction → chunking → DB storage | ✅ Working | PDFBox, no AI needed for storage |
| PDF → AI profile extraction → eligibility check | ✅ Working* | Requires Gemini key |
| Scheme catalog browse + keyword search | ✅ Working | `/api/schemes`, `/search` |
| Document chunk management (list/search/view/delete) | ✅ Working | `/api/documents/*` |
| Ask-AI Q&A over uploaded chunks | ✅ Working* | Keyword retrieval + Gemini |
| Scheme CRUD API | ✅ Working | No UI for create/edit/delete |
| Profile re-analysis from stored filename | ✅ Working (API only) | `/api/recommendations/from-document` |
| User accounts / auth | ❌ Not implemented | |
| Vector/semantic search | ❌ Not implemented | keyword `LIKE` only |
| Execution history / audit log | ❌ Not implemented | analyses are not persisted |
| Multilingual | ❌ Not implemented | UI English; one RagService message is Hinglish |

\* Requires a valid `GOOGLE_API_KEY`. Without it the backend runs and all
non-AI endpoints work, but AI endpoints return 500 errors.

## Application workflow

```
Citizen ──► React UI (localhost:5173)
              │
              ├─ Manual form ──POST /api/recommendations/form──┐
              └─ PDF upload ────POST /api/recommendations/analyze
                                 │  PDFBox extract → chunk →
                                 │  save document_chunks →
                                 │  Gemini profile extraction ────┤
                                                                 ▼
                                              EligibilityService
                                              for each scheme in DB:
                                              build prompt → Gemini →
                                              parse {status, reason,
                                              missingInformation}
                                              drop NOT_ELIGIBLE
                                                                 │
                                                                 ▼
                                              JSON recommendations
                                              (status badge, reason,
                                              benefits, eligibility,
                                              official website link)
```

## Modules & how they communicate

- **Frontend → Backend**: REST over HTTP, JSON bodies; multipart for PDF
  uploads. Base URL `http://localhost:8080` (override `VITE_API_URL`).
- **Backend → DB**: Spring Data JPA repositories.
- **Backend → Gemini**: official `google-genai` Java SDK
  (`models.generateContent`), API-key auth.
- **Seed data**: `SchemeDataInitializer` inserts 3 schemes at startup if
  absent (idempotent by name).

## Previous developer's work (git history)

- `c677714` Initial commit — full app.
- `c7bf220` Fixed GitHub links.
- `d270042` Java 25 target bump; docs; compile verified.
- Uncommitted local changes (kept): H2 test dependency + H2-backed test
  properties in `DemoApplicationTests`.

## Gaps taken over by this handover

1. `application.properties` was **missing entirely** — backend could not
   start. Now created (gitignored) + `application.properties.example`
   committed; H2 added as runtime dep so the app runs with zero installs.
2. CORS was only on `/api/recommendations/*` — all other endpoints were
   unreachable from the Vite dev server. Fixed with global `CorsConfig`.
3. Frontend was a single 1240-line page mixing marketing hero + tool.
   Rebuilt as a 5-module dark SaaS UI, all views backed by real endpoints.
