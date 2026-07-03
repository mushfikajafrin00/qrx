# QRX — Prescription Manager

A medical prescription management platform for doctors, assistants, and admins. Built as a pnpm monorepo.

## Stack

- **Frontend**: React + Vite + TailwindCSS + shadcn/ui (`artifacts/rxmanager`)
- **Backend**: Express 5 + Drizzle ORM + PostgreSQL (`artifacts/api-server`)
- **Shared libs**: `lib/db` (schema + Drizzle), `lib/api-spec` (OpenAPI + orval codegen), `lib/api-zod`, `lib/api-client-react`

## How to run

Both workflows start automatically:

| Workflow | Command | Port |
|----------|---------|------|
| API Server | `pnpm --filter @workspace/api-server run dev` | 8080 |
| Frontend | `pnpm --filter @workspace/rxmanager run dev` | 25108 |

### First-time setup

```bash
pnpm install
pnpm --filter @workspace/db exec drizzle-kit push --config=drizzle.config.ts
```

## Environment variables / secrets

| Key | Where | Notes |
|-----|-------|-------|
| `DATABASE_URL` | Runtime-managed | Auto-provisioned by Replit |
| `SESSION_SECRET` | Secret | HMAC signing key for auth tokens |

## Default seed users

The API seeds these on first start (see `artifacts/api-server/src/lib/seed.ts`):

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@qrx.com.bd` | `admin123` |
| Doctor | `amir@example.com` | `doctor123` |
| Patient | `patient@example.com` | `patient123` |

## Schema changes

Edit `lib/db/src/schema/`, then run:

```bash
pnpm --filter @workspace/db exec drizzle-kit push --config=drizzle.config.ts
```

## User preferences

- Keep existing project structure — do not restructure or migrate unless explicitly asked.
- Bangla font: use Unicode Kalpurush (self-hosted), NOT SutonnyMJ.
