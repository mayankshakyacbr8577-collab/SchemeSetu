# SchemeSetu Frontend

React + Vite frontend for SchemeSetu — an AI-powered government scheme
recommendation platform for Indian citizens.

## Stack

- React 19
- Vite 8
- Plain CSS design system (dark theme, no UI framework)
- Fetch-based API client (`src/api.js`)

## Run

```bash
npm install
npm run dev
```

Opens on http://localhost:5173. The backend (Spring Boot) must be
running on http://localhost:8080, or set `VITE_API_URL` in a `.env`
file to point elsewhere.

## Structure

```
src/
  api.js            API client for all backend endpoints
  utils.js          Formatting helpers (status, income, dates)
  App.jsx           App shell: sidebar navigation + topbar
  views/
    Dashboard.jsx   Platform overview and stats
    FindSchemes.jsx Manual form + PDF analysis + results
    Schemes.jsx     Scheme catalog search
    Documents.jsx   Uploaded PDF chunks management
    AskAI.jsx       Q&A over document chunks via Groq
  index.css         Design system (dark premium theme)
```

## Scripts

| Command         | Description          |
| --------------- | -------------------- |
| `npm run dev`   | Start dev server     |
| `npm run build` | Production build     |
| `npm run lint`  | Oxlint               |
| `npm run preview` | Preview production build |
