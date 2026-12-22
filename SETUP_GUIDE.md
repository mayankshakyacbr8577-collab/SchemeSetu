# SETUP_GUIDE.md — SchemeSetu

Verified on Windows 11, JDK 26, Node 24, Maven wrapper (no system Maven
needed).

## Prerequisites

| Tool | Version | Needed for |
|---|---|---|
| JDK | 25+ (26 tested) | Backend |
| Node.js + npm | 20+ (24 tested) | Frontend |
| Gemini API key | free at aistudio.google.com/apikey | AI features (optional for boot) |
| MySQL 8 / XAMPP | optional | Production DB (H2 used by default) |

## 1. Clone

```bash
git clone https://github.com/mayankshakyacbr8577-collab/SchemeSetu.git
cd SchemeSetu
```

## 2. Backend config

`backend/src/main/resources/application.properties` is **gitignored**.
Create it once:

```bash
cp backend/src/main/resources/application.properties.example \
   backend/src/main/resources/application.properties
```

Defaults already work for local dev (embedded H2 database in
`backend/data/`). To enable AI features, set your Gemini key — pick ONE:

**Option A — `backend/.env` (recommended):**

```powershell
cd backend
copy .env.example .env   # then edit .env and paste your key
```

`backend/.env` is loaded automatically at startup
(`spring.config.import`), is gitignored, and supports:

```
GOOGLE_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
```

**Option B — environment variable:**

```powershell
# Windows PowerShell
$env:GOOGLE_API_KEY="AIza..."
.\backend\mvnw.cmd -f backend spring-boot:run
```

```bash
# Git Bash / Linux
export GOOGLE_API_KEY="AIza..."
cd backend && ./mvnw spring-boot:run
```

OS environment variables take precedence over `backend/.env`.

### Using MySQL instead of H2

1. Create schema: `CREATE DATABASE schemesetu;`
2. Set env vars (or edit `application.properties`):

```
DB_URL=jdbc:mysql://localhost:3306/schemesetu?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
DB_USERNAME=root
DB_PASSWORD=yourpassword
DB_DRIVER=com.mysql.cj.jdbc.Driver
```

Hibernate `ddl-auto=update` creates the tables automatically on boot.

## 3. Start the backend

```bash
cd backend
./mvnw spring-boot:run        # Windows: mvnw.cmd spring-boot:run
```

Wait for `Started DemoApplication` in the log. Verify:

```bash
curl http://localhost:8080/api/status
# → Government Scheme RAG System is Running Successfully!

curl http://localhost:8080/api/schemes
# → JSON array with 3 seeded schemes (PMAY-G, Ujjwala, PM-JAY)
```

A minimal upload test page is also served at
`http://localhost:8080/upload.html` (static, same-origin — no CORS needed).

## 4. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The topbar shows a live "API connected /
API offline" pill polling `/api/status` every 30 s.

To point the frontend at a non-default backend:

```bash
# frontend/.env  (gitignored pattern *.local / .env)
VITE_API_URL=http://localhost:8080
```

## 5. First-run checklist

- [ ] `GET /api/status` → 200
- [ ] `GET /api/schemes` → 3 schemes
- [ ] Frontend topbar shows **API connected**
- [ ] Overview page shows scheme/chunk counts
- [ ] With `GOOGLE_API_KEY` set: Find Schemes → submit form → recommendations appear
- [ ] Without key: AI endpoints return an error alert (expected)

## 6. Production-style run

```bash
cd backend && ./mvnw -DskipTests package
java -jar target/demo-0.0.1-SNAPSHOT.jar
```

Serve the frontend build statically:

```bash
cd frontend
npm run build
npm run preview    # or any static host; set VITE_API_URL at build time
```

## Ports

| Service | Port |
|---|---|
| Spring Boot API | 8080 (`SERVER_PORT`) |
| Vite dev server | 5173 |
| MySQL (if used) | 3306 |
| H2 (dev) | embedded, file in `backend/data/` |
