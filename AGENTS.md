# AGENTS.md — SchemeSetu

> AI-powered government scheme recommendation platform for Indian citizens.
> React + Vite frontend, Spring Boot backend, MySQL (dev: H2), Gemini LLM, PDFBox.

---

## 1. Project Overview

SchemeSetu helps citizens discover relevant Indian government welfare schemes.

Two input paths:

1. **Manual Profile Entry** — user fills a form (age, gender, state, income,
   occupation, category, etc.) → backend evaluates every scheme in the DB via
   the Gemini LLM → returns per-scheme eligibility status.
2. **PDF Upload** — user uploads a profile PDF → PDFBox extracts text → text is
   chunked (1000 chars, 200 overlap) → chunks stored in `document_chunks` table
   → Gemini extracts a structured JSON profile → same eligibility pipeline.

There is also a lightweight RAG-style Q&A endpoint (`/api/ai/ask`) that
retrieves document chunks by keyword and answers via Gemini. There are **no
embeddings / vector search** — retrieval is plain `LIKE` keyword matching.

### What this is NOT

- Not a real RPA tool (no browser/UI automation, no bot workflows). "RAG" here
  means retrieval + LLM generation, not robotic process automation.
- Not an official government service — all results are *preliminary
  assessments*, not eligibility guarantees.
- No authentication, no user accounts, no persistence of analyses.

## 2. Repository Layout

```
SchemeSetu-
├── README.md                     Project overview (original)
├── AGENTS.md                     This file
├── PROJECT_OVERVIEW.md           Detailed product/feature docs
├── ARCHITECTURE.md               System architecture & data flow
├── SETUP_GUIDE.md                Install & run instructions
├── API_DOCUMENTATION.md          REST endpoint reference
├── DATABASE_DOCUMENTATION.md     Schema & entities
├── DEVELOPMENT_STATUS.md         Feature status & known issues
├── TROUBLESHOOTING.md            Common problems & fixes
├── backend/                         Spring Boot backend (Maven)
│   ├── pom.xml
│   ├── mvnw / mvnw.cmd
│   └── src/main/
│       ├── java/com/mahi/demo/
│       │   ├── DemoApplication.java
│       │   ├── SchemeDataInitializer.java      Seeds 3 schemes on startup
│       │   ├── controller/                     REST controllers
│       │   ├── service/                        Business logic
│       │   ├── entity/                         JPA entities
│       │   ├── repository/                     Spring Data JPA repos
│       │   ├── config/CorsConfig.java          Global CORS for /api/**
│       │   └── exception/GlobalExceptionHandler.java
│       └── resources/
│           ├── application.properties          Local config (GITIGNORED)
│           ├── application.properties.example  Committed template
│           └── static/upload.html              Minimal PDF upload test page
└── frontend/   React + Vite frontend
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── api.js                API client (all endpoints)
        ├── utils.js              Formatting helpers
        ├── App.jsx               Shell: sidebar + topbar + view router
        ├── views/                Dashboard, FindSchemes, Schemes,
        │                         Documents, AskAI
        └── index.css             Design system (dark theme)
```

## 3. Technology Stack

### Frontend

| Concern | Choice |
|---|---|
| Framework | React 19 |
| Build tool | Vite 8 |
| Language | JSX (no TypeScript) |
| Routing | None — state-based view switching in `App.jsx` |
| State | React `useState`/`useEffect` only |
| Styling | Hand-written CSS design system (`index.css`), dark theme |
| HTTP | `fetch` via `src/api.js` |
| Lint | oxlint |
| UI libs | **None** — no component library, no router, no state lib |

### Backend

| Concern | Choice |
|---|---|
| Framework | Spring Boot **4.1.2** |
| Language | Java **25** (runs on JDK 26 too) |
| Web | `spring-boot-starter-webmvc` (Spring MVC, `@RestController`) |
| Data | Spring Data JPA + Hibernate |
| DB (prod) | MySQL 8 (`mysql-connector-j`) |
| DB (dev default) | H2 file DB (`./backend/data/schemesetudb`) |
| PDF | Apache PDFBox 3.0.5 |
| AI | Google Gemini API via official `google-genai` Java SDK |
| Validation | `spring-boot-starter-validation` (Jakarta) |
| Config | `application.properties` + env vars |
| Tests | JUnit 5 + H2 in-memory (`DemoApplicationTests`) |

### External services

- **Gemini API** — Google Generative Language API via the official
  `com.google.genai:google-genai` SDK, default model `gemini-3.5-flash-lite`
  (configurable via `GEMINI_MODEL`). Requires `GOOGLE_API_KEY`. Without
  it the app starts but all AI endpoints return a clear config error.

## 4. Backend Structure (`backend/`)

Package root: `com.mahi.demo`

### Controllers

| Class | Base path | Purpose |
|---|---|---|
| `HomeController` | `/`, `/api/status` | Health check |
| `RecommendationController` | `/api/recommendations` | `/form` (JSON profile) and `/analyze` (PDF upload) — main workflow |
| `RecommendationWorkflowController` | `/api/recommendations/from-document` | Re-run pipeline for an already-ingested fileName |
| `PdfController` | `/api/documents/upload` | Extract → chunk → store PDF (no AI) |
| `DocumentController` | `/api/documents/*` | CRUD/search over stored chunks |
| `GovernmentSchemeController` | `/api/schemes` | CRUD + search over scheme catalog |
| `ProfileController` | `/api/profile/extract` | Extract JSON profile from stored fileName |
| `RagController` | `/api/ai/ask` | Keyword retrieval + Gemini Q&A |
| `GeminiTestController` | `/api/ai/test` | Gemini connectivity smoke test |

CORS is handled globally by `config/CorsConfig.java` for all `/api/**`
routes via `allowedOriginPatterns` (origins from
`app.cors.allowed-origins`, dev default `http://localhost:*` +
`http://127.0.0.1:*` so any Vite/preview port works; set
`CORS_ALLOWED_ORIGINS` to explicit origins in production).

### Services

| Class | Responsibility |
|---|---|
| `EligibilityService` | Loops all schemes, builds a detailed prompt per scheme, calls Gemini, parses JSON `{status, reason, missingInformation}`, drops `NOT_ELIGIBLE` results |
| `ProfileExtractionService` | Loads chunks for a fileName, asks Gemini for structured JSON profile, normalizes OCR'd state names |
| `GeminiService` | Single `generateAnswer(question, context)` → Gemini `generateContent`; 120 s SDK timeout, sanitized error mapping |
| `PdfService` | PDFBox text extraction, validates `.pdf` extension |
| `TextChunkService` | Fixed-window chunking: 1000 chars, 200 overlap |
| `DocumentChunkService` | Persists chunks (deletes existing for same fileName first) |
| `GovernmentSchemeService` | Scheme CRUD + multi-field keyword search |
| `RagService` | Keyword/`LIKE` retrieval over chunks → Gemini answer |

### Entities / DB

- `GovernmentScheme` → table `government_scheme`: id, scheme_name,
  description, eligibility, benefits, official_website
- `DocumentChunk` → table `document_chunks`: id, file_name, chunk_number,
  content (`@Lob`)

`SchemeDataInitializer` (CommandLineRunner) seeds 3 schemes on startup if
missing: PMAY-Gramin, PM Ujjwala Yojana, Ayushman Bharat PM-JAY.

## 5. Frontend Structure

- `src/api.js` — single API client; `VITE_API_URL` env var overrides the
  default `http://localhost:8080`.
- `src/App.jsx` — sidebar shell + topbar (live backend status pill, polls
  `/api/status` every 30 s) + view switching via `useState`.
- `src/views/` — one file per module, all backed by real endpoints.
- `src/index.css` — complete design system (CSS variables, dark theme).
- `src/utils.js` — status/income/date formatting shared by views.

## 6. Configuration & Environment

Backend reads `backend/src/main/resources/application.properties`
(**gitignored** — create from `application.properties.example`).

| Variable | Default | Purpose |
|---|---|---|
| `SERVER_PORT` | `8080` | Backend port |
| `DB_URL` | `jdbc:h2:file:./data/schemesetudb;AUTO_SERVER=TRUE` | JDBC URL |
| `DB_USERNAME` / `DB_PASSWORD` | `sa` / *(empty)* | DB credentials |
| `DB_DRIVER` | `org.h2.Driver` | JDBC driver class |
| `GOOGLE_API_KEY` | *(empty)* | **Required for AI features** |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` | Gemini model |

Frontend: optional `VITE_API_URL` in `frontend/.env`.

For MySQL instead of H2, set:

```
DB_URL=jdbc:mysql://localhost:3306/schemesetu?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
DB_USERNAME=root
DB_PASSWORD=...
DB_DRIVER=com.mysql.cj.jdbc.Driver
```

and create the `schemesetu` schema. `spring.jpa.hibernate.ddl-auto=update`
creates tables automatically.

## 7. Commands

```bash
# Backend (from backend/)
./mvnw spring-boot:run          # Windows: mvnw.cmd spring-boot:run
./mvnw -DskipTests package      # build jar -> target/
./mvnw test                     # H2-backed context test

# Frontend (from frontend/)
npm install
npm run dev                     # http://localhost:5173
npm run build
npm run lint                    # oxlint
npm run preview
```

## 8. Coding Conventions

- Backend: constructor injection, `@Service`/`@RestController`, package
  `com.mahi.demo`, compact Java style, no Lombok.
- Frontend: functional components + hooks, no TypeScript, CSS classes in
  `index.css` design system (`card`, `btn-*`, `badge-*`, `form-field`,
  `table`, `alert-*`, `stat-card`, `scheme-card`, `result-detail`…).
- Never commit secrets — `application.properties`, `.env` are gitignored.
- AI prompts live inside the services that use them; keep prompt changes
  surgical — the eligibility prompt encodes per-scheme business rules.

## 9. Design / UI Rules

- Premium green theme, light and dark. Tokens live in `:root` (dark) and
  `:root[data-theme="light"]` in `index.css`; all colors must be CSS
  variables — no hard-coded colors in components. The theme is set via
  `data-theme` on `<html>` by an inline script in `index.html`
  (localStorage `schemesetu-theme`, falling back to `prefers-color-scheme`)
  and toggled by the sun/moon button in the topbar (`App.jsx`).
- Layout is a sticky **top navigation bar** (no sidebar): "Scheme" + gold
  "Setu" brand, nav links with a green underline for the active view, API
  status pill (clickable Retry when offline) and theme toggle. Content
  max-width 1160 px; on mobile the nav scrolls horizontally under the logo.
- Typography: Fraunces 500 for headings, Manrope 400/600/700 for body and
  buttons (`--font-heading` / `--font-body`). Base 15 px, line-height 1.6.
- Radii: hero 20 px (`--radius-lg`), cards/lists 14 px (`--radius`),
  buttons/inputs 8 px (`--radius-sm`). No gradients (except skeleton
  shimmer), no emoji icons — inline SVG only. Gold (`--gold`) is a brand
  accent (logo, hero illustration) — never a status color.
- Every button must call a real endpoint or navigate — no dead UI.
  Exceptions: the theme toggle and the offline status pill (retries the
  `/api/status` check).
- Status colors: green=ELIGIBLE, amber=NEEDS_MORE_INFORMATION,
  red=NOT_ELIGIBLE/error — always paired with a text label.

## 10. Known Limitations & Bugs

See `DEVELOPMENT_STATUS.md` and `TROUBLESHOOTING.md`. Highlights:

- No auth — all endpoints are public.
- No vector embeddings — retrieval is keyword `LIKE` matching.
- `GeminiTestController` is a dev utility; safe to remove in production.
- `EligibilityService` makes N sequential Gemini calls (one per scheme) —
  slow (tens of seconds) and costly; consider caching/parallelizing.
- Gemini calls have a 120 s SDK timeout but no retries; a slow/hung
  provider can still delay a request thread.
- H2 is on the runtime classpath for zero-install dev; MySQL is the
  intended production database (switch via `DB_*` env vars).

## 11. Roadmap Suggestions

- Global CORS already in place (`CorsConfig`); origins via env var.
- Add `application-mysql.properties` profile; Flyway migrations instead of
  `ddl-auto=update`.
- Auth (Spring Security) if exposing beyond localhost.
- Replace keyword retrieval with embeddings (pgvector / Chroma).
- Rate limiting + Gemini timeout/retry; cache eligibility results.
- Execution history table if "RPA-style" run tracking is desired.
