# DEVELOPMENT_STATUS.md — SchemeSetu

_Last updated: 2026-12-22_

## Verification performed

| Check | Result |
|---|---|
| `./mvnw -DskipTests package` | ✅ Builds clean (Java 26, target 25) |
| `./mvnw spring-boot:run` (H2 default) | ✅ Starts, seeds 3 schemes |
| `GET /api/status` | ✅ 200 |
| `GET /api/schemes` | ✅ 3 seeded schemes |
| `GET /api/documents/chunks` | ✅ `[]` |
| CORS preflight/headers on `/api/schemes` | ✅ `Access-Control-Allow-Origin: http://localhost:5173` |
| `POST /api/documents/upload` (test PDF) | ✅ 1 chunk extracted & stored |
| `GET /api/documents/search?keyword=` | ✅ (after CLOB→TEXT fix) |
| `DELETE /api/documents/delete-by-filename` | ✅ (after @Transactional fix) |
| `POST /api/recommendations/form` without Gemini key | ⚠️ Runs, returns 500 `{success:false}` — expected without `GOOGLE_API_KEY` |
| `npm install && npm run build` | ✅ Builds (252 kB JS) |
| `npm run lint` (oxlint) | ✅ 0 errors, 1 benign warning |
| `npm run dev` + browser preview | ✅ Serves on :5173 |
| End-to-end AI recommendation | ❌ Not tested — no `GOOGLE_API_KEY` available in this environment |
| PDF upload → chunking | ❌ Not tested end-to-end (code path verified by inspection; `/api/documents/upload` needs a sample PDF) |

## Feature status

### Backend — implemented & working
- All 9 controllers, 8 services, 2 entities, global exception handler.
- Scheme seeding, scheme CRUD/search.
- Document chunk CRUD/search/delete.
- PDF extract → chunk → persist pipeline.
- Gemini integration (profile extraction, eligibility, RAG Q&A, test).

### Backend — gaps / tech debt
- No retries on Gemini calls (120 s SDK timeout is configured).
- Sequential per-scheme Gemini calls — slow, costly.
- No pagination; `findAll()` everywhere.
- No auth, no rate limiting, no request logging.
- `GeminiTestController` is dev-only utility.
- `upload.html` is a bare-bones test page (kept intentionally).
- `RecommendationController` has redundant `@CrossOrigin` (global CORS
  config now exists).
- `DocumentChunk` has no timestamps → "recent activity" ordering is
  impossible without schema change.

### Frontend — implemented
- Sidebar shell: Overview, Find Schemes, Scheme Catalog, Documents, Ask AI.
- Live backend status pill (30 s polling).
- Find Schemes: full 15-field manual form + drag-drop PDF upload +
  profile summary + recommendation cards with expandable details.
- Scheme Catalog: search + expandable details + official links.
- Documents: per-file grouping, chunk preview, keyword search, upload,
  delete (per file).
- Ask AI: Q&A with history list.
- Loading skeletons, empty states, error alerts, disabled states.

### Frontend — gaps
- No routing/deep links (state-based views).
- No tests.
- Ask AI / Documents search hit backend every keystroke-submit (fine).
- No toast system — inline alerts only.

## Bugs fixed during takeover

1. **Backend could not start** — `application.properties` missing from
   repo (gitignored, never committed). Created from new
   `application.properties.example`; defaults to embedded H2.
2. **CORS blocked most endpoints** — only `/api/recommendations/*` had
   `@CrossOrigin`. Added `CorsConfig` for all `/api/**`.
3. **H2 unavailable at runtime** — was test-scoped; promoted to runtime
   scope for zero-install dev.
4. **Frontend hardcoded `localhost:8080`** — now `VITE_API_URL` override.
5. **Unused assets/template README** — removed; real README written.
6. **`/api/documents/search` always 500** — `@Lob` mapped `content` to
   CLOB; Hibernate rejects `UPPER()` on CLOB. Changed to
   `@Column(columnDefinition = "TEXT")`.
7. **`DELETE /api/documents/*` always 500** — derived `deleteBy*` queries
   need a transaction; added `@Transactional` to both delete endpoints.

## Files removed

- `frontend/src/App.css` (old landing-page styles)
- `src/assets/{hero.png, react.svg, vite.svg}`, `public/icons.svg`
  (unused Vite-template assets)

## Files created

- `backend/src/main/resources/application.properties` (+ `.example`)
- `backend/src/main/java/com/mahi/demo/config/CorsConfig.java`
- `frontend/src/api.js`, `src/utils.js`,
  `src/views/{Dashboard,FindSchemes,Schemes,Documents,AskAI}.jsx`
- Root docs: `AGENTS.md`, `PROJECT_OVERVIEW.md`, `ARCHITECTURE.md`,
  `SETUP_GUIDE.md`, `API_DOCUMENTATION.md`, `DATABASE_DOCUMENTATION.md`,
  `DEVELOPMENT_STATUS.md`, `TROUBLESHOOTING.md`
- `frontend/README.md` rewritten

## Modified

- `backend/pom.xml` — H2 scope test → runtime
- `.gitignore` — added `**/data/` (H2 files)
- `frontend/index.html` — title/meta
- `frontend/src/index.css` — full design system rewrite
- `frontend/src/App.jsx` — complete rewrite
- `frontend/README.md`

## Untested / needs verification with real Gemini key

- Full `/api/recommendations/*` happy path (needs `GOOGLE_API_KEY`).
- PDF upload pipeline with a real profile PDF.
- `/api/ai/ask` answer quality.
- MySQL mode (only H2 was exercised).
