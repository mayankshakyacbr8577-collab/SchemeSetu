# TROUBLESHOOTING.md — SchemeSetu

## Backend won't start

**Symptom:** `./mvnw spring-boot:run` fails immediately.

- Missing config → the app needs
  `backend/src/main/resources/application.properties`. Copy from
  `application.properties.example`. (It's gitignored — that's why fresh
  clones don't have it.)
- Port 8080 in use → set `SERVER_PORT=9090` env var, and update
  `VITE_API_URL` for the frontend.
- Java version → needs JDK 25+; JDK 26 verified working.

## `Whitelabel Error Page` / 500 on startup or first request

- Check the console for `Communications link failure` /
  `Access denied` → MySQL env vars are set but MySQL isn't running, or
  `DB_URL` is wrong. Remove `DB_*` env vars to fall back to H2.
- H2 file lock → another instance is running, or `backend/data/*.lock.db`
  is stale after a crash. Stop all java processes and delete
  `backend/data/schemesetudb.lock.db`.

## AI endpoints return errors

- `401 Unauthorized … generativelanguage.googleapis.com` → `GOOGLE_API_KEY` missing/invalid.
  Set the env var and restart the backend.
- `Gemini returned an empty response` → model name wrong; check
  `GEMINI_MODEL` (default `gemini-3.5-flash-lite`).
- Requests take 10–60 s → normal: one Gemini call per scheme, sequential.

## Frontend shows "API offline"

- Backend not running → start it first.
- Wrong port/URL → check `VITE_API_URL` in
  `frontend/.env` (requires dev-server restart).
- CORS error in browser console → the dev default already allows any
  `localhost`/`127.0.0.1` port (Vite 5173/5174 and preview proxies). If
  you serve the frontend from another host/port, set
  `CORS_ALLOWED_ORIGINS` for the backend (comma-separated).

## PDF upload fails

- "Only PDF files are supported" → extension check; file must end `.pdf`.
- "No readable text found in PDF" → scanned/image PDF (no text layer).
  OCR is not implemented.
- 413 → file > 20 MB (`spring.servlet.multipart.max-*-size`).

## Recommendations empty / all filtered

- `NOT_ELIGIBLE` schemes are intentionally hidden — an empty list can be
  correct.
- Check backend console: `EligibilityService` logs
  `Scheme: … | Status: … | Reason: …` per scheme.

## Tests

`./mvnw test` runs `DemoApplicationTests` against in-memory H2 with a fake
Gemini key — it only verifies context startup, not AI calls.

## Still stuck

- Backend logs: `backend` console output of `mvnw spring-boot:run`.
- Frontend logs: Vite terminal + browser devtools console/network tab.
- DB contents: `GET /api/documents/chunks`, `GET /api/schemes`.
