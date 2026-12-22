# DATABASE_DOCUMENTATION.md — SchemeSetu

## Engine

- **Development (default):** H2 embedded, file-backed at
  `backend/data/schemesetudb.mv.db` (JDBC URL
  `jdbc:h2:file:./data/schemesetudb;AUTO_SERVER=TRUE`).
- **Production:** MySQL 8 via `DB_*` env vars. Same schema — Hibernate
  `ddl-auto=update` manages it; there are **no migrations**.

H2 console is not enabled. To inspect the dev DB, connect any H2 client
to `jdbc:h2:file:./data/schemesetudb` or query via the REST endpoints.

## Schema (JPA entities → tables)

### `government_scheme` — `GovernmentScheme.java`

| Column | Type | Constraints |
|---|---|---|
| id | BIGINT | PK, IDENTITY |
| scheme_name | VARCHAR(200) | not null, ≤200 chars |
| description | VARCHAR(2000) | not null, ≤2000 chars |
| eligibility | TEXT (default) | not null |
| benefits | TEXT (default) | not null |
| official_website | VARCHAR(255) | nullable |

Seeded rows (inserted by `SchemeDataInitializer` if name absent):

1. Pradhan Mantri Awas Yojana - Gramin — https://pmayg.nic.in/
2. Pradhan Mantri Ujjwala Yojana — https://www.pmuy.gov.in/
3. Ayushman Bharat PM-JAY — https://pmjay.gov.in/

### `document_chunks` — `DocumentChunk.java`

| Column | Type | Notes |
|---|---|---|
| id | BIGINT | PK, IDENTITY |
| file_name | VARCHAR(255) | e.g. `<uuid>_profile.pdf` for AI-analyzed uploads, or raw filename for `/api/documents/upload` |
| chunk_number | INT | 1-based order within file |
| content | TEXT | ~1000-char chunk text |

No timestamps, no foreign keys, no user/profile tables. `content` is
mapped as `TEXT` (not `@Lob`/CLOB) because Hibernate cannot apply
`UPPER()`/`LIKE` to CLOB attributes — keyword search would 500. Chunks are
deduplicated only by `fileName` (re-upload deletes old rows for that
name via `deleteByFileName` before insert — transactional).

## Access layer

- `GovernmentSchemeRepository` — `JpaRepository` + 3 `ContainingIgnoreCase`
  finders (schemeName, description, eligibility).
- `DocumentChunkRepository` — `JpaRepository` + `findByFileName`,
  `findByFileNameContainingIgnoreCase`,
  `findByContentContainingIgnoreCase`, `deleteByFileName`.

## Relationships

None — the two tables are independent. Document chunks are linked to a
"document" only by the `file_name` string; there is no `documents` table.

## Data lifecycle

- Schemes: seeded once, editable via REST CRUD.
- Chunks: grow on every PDF analysis/upload; deletable per-chunk or
  per-file via `/api/documents/*` DELETE endpoints. **No automatic cleanup.**
