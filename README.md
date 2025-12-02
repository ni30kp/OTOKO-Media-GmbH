# Token Service (Next.js, TypeScript)

Minimal typed API for managing user access tokens using Next.js (App Router) and TypeScript, with a small UI and test coverage.

## Stack

- Next.js 14 (App Router), React 18, TypeScript 5
- In-memory storage via `TokenStore` in `lib/store.ts` (can be swapped for PostgreSQL/SQLite/Redis)
- Vitest for unit and route tests with coverage
- Dockerfile for containerized run

## Endpoints

- `POST /api/tokens`
  - Body: `{ userId: string, scopes: string[], expiresInMinutes: number }`
  - Validates: `userId` non-empty string; `scopes` non-empty array of non-empty strings; `expiresInMinutes` positive integer
  - Response: `{ id, userId, scopes, createdAt, expiresAt, token }`
- `GET /api/tokens?userId=...`
  - Lists non-expired tokens for the given `userId`
  - Optional in-memory cleanup of expired entries runs on each request

## Run locally

```bash
npm install
npm run dev
# open http://localhost:3000
```

Example requests:

```bash
# Create token
curl -X POST http://localhost:3000/api/tokens \
  -H 'Content-Type: application/json' \
  -d '{"userId":"123","scopes":["read","write"],"expiresInMinutes":60}'

# List tokens
curl "http://localhost:3000/api/tokens?userId=123"
```

## Tests & Coverage

```bash
npm run coverage
# html report: coverage/index.html
```

Covered areas:
- Request validation and expiry logic (`types/token.ts`)
- Store creation, listing, and cleanup (`lib/store.ts`)
- Route handlers for POST and GET (`app/api/tokens/route.ts`)

## Docker

```bash
docker build -t token-service .
docker run -p 3000:3000 token-service
```

## Assumptions & Simplifications

- In-memory storage is used to keep the demo minimal; a DB-backed `TokenStore` can be implemented with the same interface.
- Token IDs are `crypto.randomUUID()` and token values are random hex via `crypto.randomBytes`.
- Timestamps are ISO strings for simplicity and clarity in the API.
- The UI splits scopes via comma input and sends an array.

## Notes

- No `any` used for implementation; runtime checks guard request bodies.
- Separation of concerns: typed models in `types/`, storage in `lib/`, API handlers in `app/api/`.
